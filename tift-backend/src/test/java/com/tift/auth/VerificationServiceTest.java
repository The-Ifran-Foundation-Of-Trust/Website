package com.tift.auth;

import com.tift.auth.entity.RegistrationRequest;
import com.tift.auth.entity.User;
import com.tift.auth.repository.RegistrationRequestRepository;
import com.tift.auth.repository.UserRepository;
import com.tift.auth.service.VerificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class VerificationServiceTest {

    @Mock
    private RegistrationRequestRepository registrationRequestRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private com.tift.auth.repository.OtpVerificationRepository otpVerificationRepository;

    @InjectMocks
    private VerificationService verificationService;

    @Test
    void register_Success() {
        when(userRepository.findByUsername("newuser")).thenReturn(Optional.empty());
        when(registrationRequestRepository.findByUsername("newuser")).thenReturn(Optional.empty());
        when(otpVerificationRepository.findByEmailAndVerifiedTrue("john@tift.edu")).thenReturn(Optional.of(new com.tift.auth.entity.OtpVerification()));
        when(passwordEncoder.encode("password123")).thenReturn("encoded123");
        
        RegistrationRequest mockSaved = new RegistrationRequest("John Doe", "newuser", "john@tift.edu", "encoded123", "TEACHER", "pending");
        when(registrationRequestRepository.save(any(RegistrationRequest.class))).thenReturn(mockSaved);

        RegistrationRequest result = verificationService.register("John Doe", "newuser", "john@tift.edu", "password123", "TEACHER");

        assertNotNull(result);
        assertEquals("TEACHER", result.getRole());
        assertEquals("pending", result.getStatus());
        verify(registrationRequestRepository).save(any(RegistrationRequest.class));
    }

    @Test
    void register_LibraryStudentRole_Success() {
        when(userRepository.findByUsername("libstudent")).thenReturn(Optional.empty());
        when(registrationRequestRepository.findByUsername("libstudent")).thenReturn(Optional.empty());
        when(otpVerificationRepository.findByEmailAndVerifiedTrue("lib@tift.edu")).thenReturn(Optional.of(new com.tift.auth.entity.OtpVerification()));
        when(passwordEncoder.encode("password123")).thenReturn("encoded123");

        RegistrationRequest mockSaved = new RegistrationRequest("Lib Student", "libstudent", "lib@tift.edu", "encoded123", "LIBRARY_STUDENT", "pending");
        when(registrationRequestRepository.save(any(RegistrationRequest.class))).thenReturn(mockSaved);

        RegistrationRequest result = verificationService.register("Lib Student", "libstudent", "lib@tift.edu", "password123", "LIBRARY_STUDENT");

        assertNotNull(result);
        assertEquals("LIBRARY_STUDENT", result.getRole());
        assertEquals("pending", result.getStatus());
        verify(registrationRequestRepository).save(any(RegistrationRequest.class));
    }

    @Test
    void register_UsernameAlreadyExists() {
        when(userRepository.findByUsername("existinguser")).thenReturn(Optional.of(new User()));

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, 
            () -> verificationService.register("Jane", "existinguser", "jane@tift.edu", "pass", "STUDENT"));
        
        assertEquals("Username already exists", ex.getMessage());
        verify(registrationRequestRepository, never()).save(any());
    }

    @Test
    void register_RegistrationAlreadyPending() {
        when(userRepository.findByUsername("pendinguser")).thenReturn(Optional.empty());
        when(registrationRequestRepository.findByUsername("pendinguser")).thenReturn(Optional.of(new RegistrationRequest()));

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, 
            () -> verificationService.register("Jane", "pendinguser", "jane@tift.edu", "pass", "STUDENT"));
        
        assertEquals("Registration request already pending for this username", ex.getMessage());
        verify(registrationRequestRepository, never()).save(any());
    }

    @Test
    void register_DuplicateEmail_ThrowsIllegalArgumentException() {
        when(userRepository.findByUsername("uniqueuser")).thenReturn(Optional.empty());
        when(registrationRequestRepository.findByUsername("uniqueuser")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("dup@tift.edu")).thenReturn(Optional.of(new User()));

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, 
            () -> verificationService.register("Jane", "uniqueuser", "dup@tift.edu", "password123", "STUDENT"));
        
        assertEquals("Email address already registered", ex.getMessage());
        verify(registrationRequestRepository, never()).save(any());
    }
}
