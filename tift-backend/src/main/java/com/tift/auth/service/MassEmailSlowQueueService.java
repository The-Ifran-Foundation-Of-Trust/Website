package com.tift.auth.service;

import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.auth.entity.User;
import com.tift.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class MassEmailSlowQueueService {

    private static final Logger log = LoggerFactory.getLogger(MassEmailSlowQueueService.class);

    private final EmailService emailService;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;

    private volatile long delayIntervalMs = 8000L; // 8-second interval delay for 5-minute slow queue

    public MassEmailSlowQueueService(EmailService emailService,
                                     UserRepository userRepository,
                                     StudentRepository studentRepository) {
        this.emailService = emailService;
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
    }

    public void setDelayIntervalMs(long delayIntervalMs) {
        this.delayIntervalMs = delayIntervalMs;
    }

    public long getDelayIntervalMs() {
        return delayIntervalMs;
    }

    @Async("taskExecutor")
    public void sendMassAnnouncementEmailAsync(String title, String content, String targetAudience) {
        log.info("Initiating 5-minute slow queue for announcement: title='{}', targetAudience='{}'", title, targetAudience);

        List<String> recipientEmails;

        if (targetAudience != null && targetAudience.startsWith("Class ")) {
            List<StudentEntity> students = studentRepository.findByClassName(targetAudience);
            recipientEmails = students.stream()
                    .map(StudentEntity::getEmail)
                    .filter(e -> e != null && !e.isBlank())
                    .distinct()
                    .toList();
        } else if (targetAudience != null && ("LIBRARY".equalsIgnoreCase(targetAudience) || "LIBRARY_STUDENT".equalsIgnoreCase(targetAudience) || "LIBRARY_MEMBERS".equalsIgnoreCase(targetAudience))) {
            Set<String> emails = new LinkedHashSet<>();
            studentRepository.findAll().stream()
                    .filter(s -> "Library".equalsIgnoreCase(s.getClassName()) || (s.getRollNo() != null && s.getRollNo().startsWith("LIB-")))
                    .map(StudentEntity::getEmail)
                    .filter(e -> e != null && !e.isBlank())
                    .forEach(emails::add);
            userRepository.findAll().stream()
                    .filter(User::isActive)
                    .filter(u -> u.getEmail() != null && !u.getEmail().isBlank())
                    .filter(u -> "LIBRARY_STUDENT".equalsIgnoreCase(u.getRole()) || "LIBRARY".equalsIgnoreCase(u.getRole()))
                    .map(User::getEmail)
                    .forEach(emails::add);
            recipientEmails = new ArrayList<>(emails);
        } else {
            List<User> users = userRepository.findAll();
            Set<String> emails = new LinkedHashSet<>();
            users.stream()
                    .filter(User::isActive)
                    .filter(u -> u.getEmail() != null && !u.getEmail().isBlank())
                    .filter(u -> {
                        if (targetAudience == null || targetAudience.isBlank() || "ALL".equalsIgnoreCase(targetAudience)) {
                            return true;
                        }
                        String role = u.getRole();
                        if (role != null) {
                            if (targetAudience.equalsIgnoreCase(role) || targetAudience.equalsIgnoreCase(role + "S")) {
                                return true;
                            }
                            if ("STUDENTS".equalsIgnoreCase(targetAudience) && "STUDENT".equalsIgnoreCase(role)) {
                                return true;
                            }
                            if ("TEACHERS".equalsIgnoreCase(targetAudience) && "TEACHER".equalsIgnoreCase(role)) {
                                return true;
                            }
                            if (("LIBRARY".equalsIgnoreCase(role) || "LIBRARY_STUDENT".equalsIgnoreCase(role)) &&
                                ("LIBRARY".equalsIgnoreCase(targetAudience) || "LIBRARY_STUDENT".equalsIgnoreCase(targetAudience) || "LIBRARY_MEMBERS".equalsIgnoreCase(targetAudience))) {
                                return true;
                            }
                        }
                        return false;
                    })
                    .map(User::getEmail)
                    .forEach(emails::add);

            if (targetAudience == null || targetAudience.isBlank() || "ALL".equalsIgnoreCase(targetAudience)) {
                studentRepository.findAll().stream()
                        .map(StudentEntity::getEmail)
                        .filter(e -> e != null && !e.isBlank())
                        .forEach(emails::add);
            }

            recipientEmails = new ArrayList<>(emails);
        }

        log.info("Resolved {} recipient(s) for announcement mass email dispatch", recipientEmails.size());

        String subject = "TIFT Announcement: " + title;
        for (int i = 0; i < recipientEmails.size(); i++) {
            String email = recipientEmails.get(i);
            try {
                emailService.sendGenericEmail(email, subject, content);
                log.info("[Announcement SlowQueue {}/{}] Dispatched email to {}", i + 1, recipientEmails.size(), email);

                if (delayIntervalMs > 0 && i < recipientEmails.size() - 1) {
                    Thread.sleep(delayIntervalMs);
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                log.warn("Announcement mass email dispatch interrupted at {}/{}", i + 1, recipientEmails.size());
                break;
            } catch (Exception e) {
                log.warn("Failed to dispatch announcement email to {}: {}", email, e.getMessage());
            }
        }

        log.info("Finished mass announcement email slow queue for '{}'", title);
    }

    @Async("taskExecutor")
    public void sendClassOffNotificationAsync(String className, LocalDate cancellationDate, String reason) {
        log.info("Initiating 5-minute slow queue for class off: class='{}', date='{}'", className, cancellationDate);

        List<StudentEntity> students = studentRepository.findByClassName(className);
        List<String> recipientEmails = students.stream()
                .map(StudentEntity::getEmail)
                .filter(e -> e != null && !e.isBlank())
                .distinct()
                .toList();

        log.info("Resolved {} student recipient(s) for class off cancellation notices", recipientEmails.size());

        String subject = "Class Off Notice: " + className + " (" + cancellationDate + ")";
        String body = "Dear Student,\n\nPlease be informed that your class (" + className + 
                      ") has been declared OFF for " + cancellationDate + 
                      ".\n\nReason: " + (reason != null && !reason.isBlank() ? reason : "Scheduled Holiday") + 
                      "\n\nRegards,\nTIFT Administration";

        for (int i = 0; i < recipientEmails.size(); i++) {
            String email = recipientEmails.get(i);
            try {
                emailService.sendGenericEmail(email, subject, body);
                log.info("[ClassOff SlowQueue {}/{}] Dispatched notice to {}", i + 1, recipientEmails.size(), email);

                if (delayIntervalMs > 0 && i < recipientEmails.size() - 1) {
                    Thread.sleep(delayIntervalMs);
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                log.warn("Class off mass email dispatch interrupted at {}/{}", i + 1, recipientEmails.size());
                break;
            } catch (Exception e) {
                log.warn("Failed to dispatch class off email to {}: {}", email, e.getMessage());
            }
        }

        log.info("Finished class off mass email slow queue for class '{}'", className);
    }
}
