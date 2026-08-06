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
        return approveRequest(id, null);
    }

    @Transactional
    public VerificationResponseDto approveRequest(Integer id, String assignedClass) {
        RegistrationRequest request = registrationRequestRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Verification request not found: " + id));

        request.setStatus("APPROVED");
        registrationRequestRepository.save(request);

        // Directly copy the already-hashed password — NO re-hashing
        User newUser = new User(request.getUsername(), request.getPassword(), request.getRole());
        newUser.setEmail(request.getEmail());
        userRepository.save(newUser);

        if ("STUDENT".equalsIgnoreCase(request.getRole()) || "ACADEMIC_STUDENT".equalsIgnoreCase(request.getRole())) {
            if (studentRepository.findByUsername(request.getUsername()).isEmpty()) {
                StudentEntity student = new StudentEntity();
                student.setName(request.getName());
                student.setUsername(request.getUsername());
                student.setEmail(request.getEmail());
                String targetClass = (assignedClass != null && !assignedClass.isBlank())
                        ? assignedClass
                        : (request.getRequestedClass() != null && !request.getRequestedClass().isBlank() ? request.getRequestedClass() : "10-A");
                student.setClassName(targetClass);
                student.setRollNo("R-" + (studentRepository.count() + 101));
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
