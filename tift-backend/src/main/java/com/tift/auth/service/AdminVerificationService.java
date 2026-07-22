package com.tift.auth.service;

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

    public AdminVerificationService(RegistrationRequestRepository registrationRequestRepository,
                                    UserRepository userRepository) {
        this.registrationRequestRepository = registrationRequestRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<VerificationResponseDto> getPendingRequests() {
        return registrationRequestRepository.findByStatus("PENDING").stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    /**
     * Approve a registration request and create a corresponding User.
     *
     * CRITICAL: request.getPassword() is ALREADY BCrypt-hashed (done by VerificationService
     * at registration time). We MUST NOT re-hash it — doing so would create a double-hashed
     * password that can never be matched by AuthService.authenticate().
     */
    @Transactional
    public VerificationResponseDto approveRequest(Integer id) {
        RegistrationRequest request = registrationRequestRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Verification request not found: " + id));

        request.setStatus("APPROVED");
        registrationRequestRepository.save(request);

        // Directly copy the already-hashed password — NO re-hashing
        User newUser = new User(request.getUsername(), request.getPassword(), request.getRole());
        userRepository.save(newUser);

        return toDto(request);
    }

    @Transactional
    public VerificationResponseDto rejectRequest(Integer id) {
        RegistrationRequest request = registrationRequestRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Verification request not found: " + id));

        request.setStatus("REJECTED");
        registrationRequestRepository.save(request);

        return toDto(request);
    }

    private VerificationResponseDto toDto(RegistrationRequest r) {
        return new VerificationResponseDto(
                r.getId(), r.getName(), r.getUsername(),
                r.getEmail(), r.getRole(), r.getStatus()
        );
    }
}
