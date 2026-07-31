package com.tift.auth.service;

import com.tift.auth.entity.RegistrationRequest;
import com.tift.auth.repository.RegistrationRequestRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VerificationService {

    private final RegistrationRequestRepository registrationRequestRepository;
    private final com.tift.auth.repository.UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public VerificationService(RegistrationRequestRepository registrationRequestRepository, com.tift.auth.repository.UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.registrationRequestRepository = registrationRequestRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public RegistrationRequest register(String name, String username, String email, String password, String role) {
        return register(name, username, email, password, role, null);
    }

    @Transactional
    public RegistrationRequest register(String name, String username, String email, String password, String role, String requestedClass) {
        if (userRepository.findByUsername(username).isPresent()) {
            throw new IllegalArgumentException("Username already exists");
        }
        if (registrationRequestRepository.findByUsername(username).isPresent()) {
            throw new IllegalArgumentException("Registration request already pending for this username");
        }
        
        // Create a new registration request with status 'PENDING'
        String encodedPassword = passwordEncoder.encode(password);
        RegistrationRequest request = new RegistrationRequest(name, username, email, encodedPassword, role.toUpperCase(), requestedClass, "PENDING");
        return registrationRequestRepository.save(request);
    }
}
