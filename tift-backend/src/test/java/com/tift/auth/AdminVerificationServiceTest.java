package com.tift.auth;

import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.auth.dto.VerificationResponseDto;
import com.tift.auth.entity.RegistrationRequest;
import com.tift.auth.entity.User;
import com.tift.auth.repository.RegistrationRequestRepository;
import com.tift.auth.repository.UserRepository;
import com.tift.auth.service.AdminVerificationService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AdminVerificationServiceTest {

    @Mock
    private RegistrationRequestRepository registrationRequestRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private com.tift.auth.service.EmailService emailService;

    @InjectMocks
    private AdminVerificationService adminVerificationService;

    @Test
    void getPendingRequests_Success() {
        RegistrationRequest r = new RegistrationRequest("John", "john1", "john@tift.edu", "pwd", "TEACHER", "PENDING");
        r.setId(1);
        when(registrationRequestRepository.findByStatus("PENDING")).thenReturn(List.of(r));

        List<VerificationResponseDto> result = adminVerificationService.getPendingRequests();
        assertEquals(1, result.size());
        assertEquals("john1", result.get(0).getUsername());
    }

    @Test
    void approveRequest_CreatesUserAndStudentForStudentRole() {
        RegistrationRequest r = new RegistrationRequest("Rohan", "rohan1", "rohan@tift.edu", "hashedPwd", "STUDENT", "10-A", "PENDING");
        r.setId(2);
        when(registrationRequestRepository.findById(2)).thenReturn(Optional.of(r));
        when(studentRepository.findByUsername("rohan1")).thenReturn(Optional.empty());
        when(studentRepository.count()).thenReturn(5L);

        VerificationResponseDto result = adminVerificationService.approveRequest(2, "10-A");

        assertNotNull(result);
        assertEquals("APPROVED", r.getStatus());
        verify(userRepository).save(any(User.class));
        verify(studentRepository).save(any(StudentEntity.class));
    }

    @Test
    void rejectRequest_Success() {
        RegistrationRequest r = new RegistrationRequest("John", "john1", "john@tift.edu", "pwd", "TEACHER", "PENDING");
        r.setId(3);
        when(registrationRequestRepository.findById(3)).thenReturn(Optional.of(r));

        VerificationResponseDto result = adminVerificationService.rejectRequest(3);
        assertEquals("REJECTED", r.getStatus());
        verify(registrationRequestRepository).save(r);
    }
}
