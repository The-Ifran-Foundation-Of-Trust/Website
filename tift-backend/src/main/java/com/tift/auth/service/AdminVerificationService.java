package com.tift.auth.service;

import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.auth.dto.VerificationResponseDto;
import com.tift.auth.entity.RegistrationRequest;
import com.tift.auth.entity.User;
import com.tift.auth.repository.RegistrationRequestRepository;
import com.tift.auth.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminVerificationService {

    private final RegistrationRequestRepository registrationRequestRepository;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final EmailService emailService;

    public AdminVerificationService(RegistrationRequestRepository registrationRequestRepository,
                                    UserRepository userRepository,
                                    StudentRepository studentRepository,
                                    EmailService emailService) {
        this.registrationRequestRepository = registrationRequestRepository;
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.emailService = emailService;
    }

    @Transactional(readOnly = true)
    public List<VerificationResponseDto> getPendingRequests() {
        return registrationRequestRepository.findByStatus("PENDING").stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    /**
     * Approve a registration request and create a corresponding User (and StudentEntity if role is STUDENT).
     *
     * CRITICAL: request.getPassword() is ALREADY BCrypt-hashed (done by VerificationService
     * at registration time). We MUST NOT re-hash it — doing so would create a double-hashed
     * password that can never be matched by AuthService.authenticate().
     */
    @Transactional
    public VerificationResponseDto approveRequest(Integer id) {
        return approveRequest(id, null, null);
    }

    @Transactional
    public VerificationResponseDto approveRequest(Integer id, String assignedClass) {
        return approveRequest(id, assignedClass, null);
    }

    @Transactional
    public VerificationResponseDto approveRequest(Integer id, String assignedClass, List<String> assignedClasses) {
        RegistrationRequest request = registrationRequestRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Verification request not found: " + id));

        request.setStatus("APPROVED");
        registrationRequestRepository.save(request);

        // Directly copy the already-hashed password — NO re-hashing
        User newUser = new User(request.getUsername(), request.getPassword(), request.getRole());
        newUser.setEmail(request.getEmail());
        if ("TEACHER".equalsIgnoreCase(request.getRole())) {
            int teacherCount = 1;
            String rollCandidate = String.format("T-%02d", teacherCount);
            while (userRepository.existsByRollNoAndActiveTrue(rollCandidate)) {
                teacherCount++;
                rollCandidate = String.format("T-%02d", teacherCount);
            }
            newUser.setRollNo(rollCandidate);

            String classesToAssign;
            if (assignedClasses != null && !assignedClasses.isEmpty()) {
                classesToAssign = String.join(", ", assignedClasses);
            } else if (assignedClass != null && !assignedClass.isBlank()) {
                classesToAssign = assignedClass;
            } else {
                classesToAssign = "Class VI, Class IX, Class XI";
            }
            newUser.setAssignedClasses(classesToAssign);
        }
        userRepository.save(newUser);

        if ("STUDENT".equalsIgnoreCase(request.getRole()) || "ACADEMIC_STUDENT".equalsIgnoreCase(request.getRole())) {
            if (studentRepository.findByUsername(request.getUsername()).isEmpty()) {
                StudentEntity student = new StudentEntity();
                student.setName(request.getName());
                student.setUsername(request.getUsername());
                student.setEmail(request.getEmail());
                String targetClass = (assignedClass != null && !assignedClass.isBlank())
                        ? assignedClass
                        : (request.getRequestedClass() != null && !request.getRequestedClass().isBlank() ? request.getRequestedClass() : "Class VI");
                student.setClassName(targetClass);

                int classNum = 9;
                if (targetClass.contains("VI") && !targetClass.contains("XI")) {
                    classNum = 6;
                } else if (targetClass.contains("IX")) {
                    classNum = 9;
                } else if (targetClass.contains("XI")) {
                    classNum = 11;
                }

                long count = studentRepository.countByClassName(targetClass) + 1;
                String rollCandidate = classNum + "-" + count;
                while (studentRepository.existsByRollNo(rollCandidate)) {
                    count++;
                    rollCandidate = classNum + "-" + count;
                }
                student.setRollNo(rollCandidate);
                studentRepository.save(student);
            }
        } else if ("LIBRARY_STUDENT".equalsIgnoreCase(request.getRole())) {
            if (studentRepository.findByUsername(request.getUsername()).isEmpty()) {
                StudentEntity student = new StudentEntity();
                student.setName(request.getName());
                student.setUsername(request.getUsername());
                student.setEmail(request.getEmail());
                student.setClassName("Library");

                long count = studentRepository.countByClassName("Library") + 1;
                String rollCandidate = String.format("LIB-%02d", count);
                while (studentRepository.existsByRollNo(rollCandidate)) {
                    count++;
                    rollCandidate = String.format("LIB-%02d", count);
                }
                student.setRollNo(rollCandidate);
                studentRepository.save(student);
            }
        }

        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            emailService.sendApprovalEmail(request.getEmail(), request.getName());
        }

        return toDto(request);
    }

    @Transactional
    public VerificationResponseDto rejectRequest(Integer id) {
        RegistrationRequest request = registrationRequestRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Verification request not found: " + id));

        request.setStatus("REJECTED");
        registrationRequestRepository.save(request);

        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            emailService.sendRejectionEmail(request.getEmail(), request.getName());
        }

        return toDto(request);
    }

    private VerificationResponseDto toDto(RegistrationRequest r) {
        return new VerificationResponseDto(
                r.getId(), r.getName(), r.getUsername(),
                r.getEmail(), r.getRole(), r.getRequestedClass(), r.getStatus()
        );
    }
}
