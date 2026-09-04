package com.tift.academic.service;

import com.tift.academic.dto.TeacherAnalyticsDto;
import com.tift.academic.dto.TeacherDto;
import com.tift.academic.dto.TeacherProfileDto;
import com.tift.academic.entity.ClassCancellation;
import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.ClassCancellationRepository;
import com.tift.academic.repository.StudentRepository;
import com.tift.attendance.entity.AttendanceRecordEntity;
import com.tift.auth.entity.User;
import com.tift.auth.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TeacherManagementService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final ClassCancellationRepository classCancellationRepository;

    public TeacherManagementService(UserRepository userRepository,
                                  StudentRepository studentRepository,
                                  ClassCancellationRepository classCancellationRepository) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.classCancellationRepository = classCancellationRepository;
    }

    @Transactional(readOnly = true)
    public List<TeacherDto> getAllTeachers() {
        return userRepository.findByRole("TEACHER").stream()
                .filter(User::isActive)
                .map(u -> {
                    List<String> classes = parseAssignedClasses(u.getAssignedClasses());
                    TeacherDto dto = new TeacherDto(
                            u.getId(),
                            u.getUsername(),
                            u.getUsername(),
                            u.getEmail() != null ? u.getEmail() : u.getUsername() + "@tift.edu",
                            u.getRole(),
                            u.getRollNo(),
                            classes
                    );
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public TeacherDto updateTeacher(Integer id, TeacherDto dto) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Teacher user not found with ID: " + id));

        if (dto.getUsername() != null && !dto.getUsername().isBlank()) {
            user.setUsername(dto.getUsername());
        }
        if (dto.getEmail() != null && !dto.getEmail().isBlank()) {
            user.setEmail(dto.getEmail());
        }
        if (dto.getAssignedClasses() != null && !dto.getAssignedClasses().isEmpty()) {
            user.setAssignedClasses(String.join(",", dto.getAssignedClasses()));
        }

        userRepository.save(user);

        List<String> classes = parseAssignedClasses(user.getAssignedClasses());
        return new TeacherDto(
                user.getId(),
                user.getUsername(),
                user.getUsername(),
                user.getEmail() != null ? user.getEmail() : user.getUsername() + "@tift.edu",
                user.getRole(),
                user.getRollNo(),
                classes
        );
    }

    @Transactional
    public void deleteTeacher(Integer id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Teacher user not found with ID: " + id));
        user.setActive(false);
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public TeacherProfileDto getTeacherProfile(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new EntityNotFoundException("Teacher user not found: " + username));
        String email = user.getEmail() != null ? user.getEmail() : user.getUsername() + "@tift.edu";
        List<String> assignedClasses = parseAssignedClasses(user.getAssignedClasses());
        return new TeacherProfileDto(user.getId(), user.getUsername(), user.getUsername(), email, user.getRole(), assignedClasses, user.getRollNo());
    }

    @Transactional(readOnly = true)
    public TeacherAnalyticsDto getTeacherAnalytics(Integer id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Teacher user not found with ID: " + id));

        List<String> assignedClasses = parseAssignedClasses(user.getAssignedClasses());
        List<TeacherAnalyticsDto.ClassStat> classBreakdown = new ArrayList<>();

        long totalAttendanceRecords = 0;
        long totalPresentRecords = 0;
        Set<LocalDate> sessionDates = new HashSet<>();

        for (String className : assignedClasses) {
            List<StudentEntity> students = studentRepository.findByClassNameWithAttendance(className);
            long classRecords = 0;
            long classPresent = 0;

            for (StudentEntity student : students) {
                if (student.getAttendanceRecords() != null) {
                    for (AttendanceRecordEntity record : student.getAttendanceRecords()) {
                        classRecords++;
                        totalAttendanceRecords++;
                        if ("PRESENT".equalsIgnoreCase(record.getStatus())) {
                            classPresent++;
                            totalPresentRecords++;
                        }
                        if (record.getDate() != null) {
                            sessionDates.add(record.getDate());
                        }
                    }
                }
            }

            double classRate = classRecords > 0
                    ? Math.round((classPresent * 100.0 / classRecords) * 10.0) / 10.0
                    : 100.0;

            classBreakdown.add(new TeacherAnalyticsDto.ClassStat(className, students.size(), classRate));
        }

        double overallAttendanceRate = totalAttendanceRecords > 0
                ? Math.round((totalPresentRecords * 100.0 / totalAttendanceRecords) * 10.0) / 10.0
                : 95.0;

        List<ClassCancellation> allCancellations = classCancellationRepository.findAll();
        int cancellationCount = (int) allCancellations.stream()
                .filter(c -> assignedClasses.contains(c.getClassName()))
                .count();

        int totalClasses = sessionDates.size();

        return new TeacherAnalyticsDto(
                user.getId(),
                user.getUsername(),
                user.getUsername(),
                user.getRollNo() != null ? user.getRollNo() : String.format("T-%02d", user.getId()),
                assignedClasses,
                totalClasses,
                overallAttendanceRate,
                cancellationCount,
                classBreakdown
        );
    }

    private List<String> parseAssignedClasses(String raw) {
        if (raw != null && !raw.isBlank()) {
            return Arrays.stream(raw.split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .collect(Collectors.toList());
        }
        return List.of("Class VI", "Class IX", "Class XI");
    }
}
