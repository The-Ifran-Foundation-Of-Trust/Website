package com.tift.academic.service;

import com.tift.academic.entity.EnrollmentApplication;
import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.EnrollmentApplicationRepository;
import com.tift.academic.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class EnrollmentService {

    private final EnrollmentApplicationRepository applicationRepository;
    private final StudentRepository studentRepository;

    public EnrollmentService(EnrollmentApplicationRepository applicationRepository,
                             StudentRepository studentRepository) {
        this.applicationRepository = applicationRepository;
        this.studentRepository = studentRepository;
    }

    @Transactional(readOnly = true)
    public List<EnrollmentApplication> getAllApplications() {
        return applicationRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllApplicationsAsDto() {
        return applicationRepository.findAll().stream()
                .map(a -> Map.<String, Object>of(
                        "id", a.getId(),
                        "username", a.getUsername(),
                        "description", a.getDescription() != null ? a.getDescription() : "",
                        "class", a.getClassName(),
                        "date", a.getDate() != null ? a.getDate().toString() : "",
                        "status", a.getStatus()
                ))
                .collect(Collectors.toList());
    }

    /**
     * Process student enrollment approval.
     * Enforces exclusive transaction boundary at the service layer.
     */
    @Transactional
    public StudentEntity approveEnrollment(Integer applicationId, String rollNo) {
        EnrollmentApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Application not found"));

        application.setStatus("accepted");
        applicationRepository.save(application);

        StudentEntity student = new StudentEntity();
        student.setUsername(application.getUsername());
        student.setName(application.getUsername());
        student.setEmail(application.getUsername() + "@tift.edu");
        student.setClassName(application.getClassName() != null ? application.getClassName() : "Class IX");
        student.setRollNo(rollNo != null && !rollNo.isBlank() ? rollNo : java.util.UUID.randomUUID().toString().substring(0, 8).toUpperCase());

        return studentRepository.save(student);
    }

    @Transactional
    public EnrollmentApplication rejectApplication(Integer id) {
        EnrollmentApplication application = applicationRepository.findById(id)
                .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Enrollment application not found: " + id));

        application.setStatus("rejected");
        return applicationRepository.save(application);
    }
}
