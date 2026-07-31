package com.tift.auth.repository;

import com.tift.auth.entity.RegistrationRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface RegistrationRequestRepository extends JpaRepository<RegistrationRequest, Integer> {
    Optional<RegistrationRequest> findByUsername(String username);
    Optional<RegistrationRequest> findByEmail(String email);
    List<RegistrationRequest> findByStatusAndRole(String status, String role);
    List<RegistrationRequest> findByStatus(String status);
    List<RegistrationRequest> findByStatusAndRequestedClassIn(String status, List<String> requestedClasses);
}
