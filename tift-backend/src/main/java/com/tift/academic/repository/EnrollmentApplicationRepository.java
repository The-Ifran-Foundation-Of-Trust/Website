package com.tift.academic.repository;

import com.tift.academic.entity.EnrollmentApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface EnrollmentApplicationRepository extends JpaRepository<EnrollmentApplication, Long> {
    Optional<EnrollmentApplication> findById(Long id);
    java.util.List<EnrollmentApplication> findByStatus(String status);
}
