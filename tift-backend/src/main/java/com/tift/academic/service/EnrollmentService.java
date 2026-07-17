package com.tift.academic.service;

import com.tift.academic.entity.EnrollmentApplication;
import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.EnrollmentApplicationRepository;
import com.tift.academic.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Optional;

@Service
public class EnrollmentService {

    private final EnrollmentApplicationRepository applicationRepository;
    private final StudentRepository studentRepository;

    public EnrollmentService(EnrollmentApplicationRepository applicationRepository,
                             StudentRepository studentRepository) {
        this.applicationRepository = applicationRepository;
        this.studentRepository = studentRepository;
    }

    /**
     * Process student enrollment approval.
     * Enforces exclusive transaction boundary at the service layer.
     */
    @Transactional
    public void approveEnrollment(Long applicationId, String rollNo) {
        Optional<EnrollmentApplication> appOpt = applicationRepository.findById(applicationId);
        if (appOpt.isPresent()) {
            EnrollmentApplication application = appOpt.get();
            application.setStatus("accepted");
            applicationRepository.save(application);

            StudentEntity student = new StudentEntity();
            student.setName(application.getUsername());
            student.setUsername(application.getUsername());
            student.setEmail(application.getUsername() + "@tift.edu");
            student.setClassName(application.getClassName());
            student.setRollNo(rollNo);
            studentRepository.save(student);
        }
    }
}
