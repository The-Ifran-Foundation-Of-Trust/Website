package com.tift.auth;

import com.tift.auth.dto.LoginRequest;
import com.tift.auth.dto.JwtResponse;
import com.tift.auth.entity.User;
import com.tift.auth.repository.UserRepository;
import com.tift.auth.service.AuthService;
import com.tift.common.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AuthServiceTest {

    @Mock
    private JwtTokenProvider jwtTokenProvider;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private UserRepository userRepository;

    @Mock
    private com.tift.auth.repository.OtpVerificationRepository otpVerificationRepository;

    @Mock
    private com.tift.auth.repository.PasswordResetTokenRepository passwordResetTokenRepository;

    @Mock
    private com.tift.auth.service.EmailService emailService;

    @Mock
    private com.tift.academic.repository.StudentRepository studentRepository;

    @InjectMocks
    private AuthService authService;

    private User mockUser;
    private LoginRequest loginRequest;

    @BeforeEach
    void setUp() {
        mockUser = new User();
        mockUser.setUsername("testuser");
        mockUser.setPassword("encodedPassword");
        mockUser.setRole("TEACHER");

        loginRequest = new LoginRequest();
        loginRequest.setUsername("testuser");
        loginRequest.setPassword("rawPassword");
        loginRequest.setRole("TEACHER");
    }

    @Test
    void authenticate_Success() {
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(mockUser));
        when(passwordEncoder.matches("rawPassword", "encodedPassword")).thenReturn(true);
        when(jwtTokenProvider.generateToken(eq("testuser"), anyList())).thenReturn("mock-jwt-token");

        JwtResponse response = authService.authenticate(loginRequest);

        assertNotNull(response);
        assertEquals("mock-jwt-token", response.getToken());
        verify(jwtTokenProvider).generateToken(eq("testuser"), anyList());
    }

    @Test
    void authenticate_SuccessWithEmail() {
        LoginRequest emailRequest = new LoginRequest();
        emailRequest.setUsername("testuser@tift.edu");
        emailRequest.setPassword("rawPassword");
        emailRequest.setRole("TEACHER");

        when(userRepository.findByUsername("testuser@tift.edu")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("testuser@tift.edu")).thenReturn(Optional.of(mockUser));
        when(passwordEncoder.matches("rawPassword", "encodedPassword")).thenReturn(true);
        when(jwtTokenProvider.generateToken(eq("testuser"), anyList())).thenReturn("mock-jwt-token");

        JwtResponse response = authService.authenticate(emailRequest);

        assertNotNull(response);
        assertEquals("mock-jwt-token", response.getToken());
        verify(jwtTokenProvider).generateToken(eq("testuser"), anyList());
    }

    @Test
    void authenticate_UserNotFound() {
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("testuser")).thenReturn(Optional.empty());

        assertThrows(BadCredentialsException.class, () -> authService.authenticate(loginRequest));
    }

    @Test
    void authenticate_InvalidPassword() {
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(mockUser));
        when(passwordEncoder.matches("rawPassword", "encodedPassword")).thenReturn(false);

        assertThrows(BadCredentialsException.class, () -> authService.authenticate(loginRequest));
    }

    @Test
    void authenticate_InvalidRole() {
        User localUser = new User();
        localUser.setUsername("testuser");
        localUser.setPassword("encodedPassword");
        localUser.setRole("STUDENT"); // DB role differs from requested role

        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(localUser));
        when(passwordEncoder.matches("rawPassword", "encodedPassword")).thenReturn(true);

        assertThrows(BadCredentialsException.class, () -> authService.authenticate(loginRequest));
    }

    @Test
    void requestOtp_Success() {
        when(otpVerificationRepository.findByEmail("test@tift.edu")).thenReturn(Optional.empty());

        authService.requestOtp("test@tift.edu");

        verify(otpVerificationRepository).save(any(com.tift.auth.entity.OtpVerification.class));
        verify(emailService).sendOtpEmail(eq("test@tift.edu"), anyString());
    }

    @Test
    void verifyOtp_Success() {
        com.tift.auth.entity.OtpVerification otp = new com.tift.auth.entity.OtpVerification("test@tift.edu", "123456", java.time.LocalDateTime.now().plusMinutes(5));
        when(otpVerificationRepository.findByEmail("test@tift.edu")).thenReturn(Optional.of(otp));

        authService.verifyOtp("test@tift.edu", "123456");

        assertTrue(otp.isVerified());
        verify(otpVerificationRepository).save(otp);
    }

    @Test
    void verifyOtp_InvalidCode_ThrowsIllegalArgument() {
        com.tift.auth.entity.OtpVerification otp = new com.tift.auth.entity.OtpVerification("test@tift.edu", "123456", java.time.LocalDateTime.now().plusMinutes(5));
        when(otpVerificationRepository.findByEmail("test@tift.edu")).thenReturn(Optional.of(otp));

        assertThrows(IllegalArgumentException.class, () -> authService.verifyOtp("test@tift.edu", "654321"));
    }

    @Test
    void forgotPassword_Success() {
        when(userRepository.findByEmail("test@tift.edu")).thenReturn(Optional.of(mockUser));
        when(passwordResetTokenRepository.findByEmail("test@tift.edu")).thenReturn(Optional.empty());

        authService.forgotPassword("test@tift.edu");

        verify(passwordResetTokenRepository).save(any(com.tift.auth.entity.PasswordResetToken.class));
        verify(emailService).sendPasswordResetEmail(eq("test@tift.edu"), anyString());
    }

    @Test
    void resetPassword_Success() {
        com.tift.auth.entity.PasswordResetToken prt = new com.tift.auth.entity.PasswordResetToken("test@tift.edu", "token123", java.time.LocalDateTime.now().plusMinutes(10));
        when(passwordResetTokenRepository.findByToken("token123")).thenReturn(Optional.of(prt));
        when(userRepository.findByEmail("test@tift.edu")).thenReturn(Optional.of(mockUser));
        when(passwordEncoder.encode("newPassword123")).thenReturn("encodedNewPassword");

        authService.resetPassword("token123", "newPassword123");

        assertTrue(prt.isUsed());
        assertEquals("encodedNewPassword", mockUser.getPassword());
        verify(userRepository).save(mockUser);
        verify(passwordResetTokenRepository).save(prt);
    }

    @Test
    void authenticate_DeactivatedUser_ThrowsBadCredentialsException() {
        mockUser.setActive(false);
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(mockUser));
        when(passwordEncoder.matches("rawPassword", "encodedPassword")).thenReturn(true);

        assertThrows(BadCredentialsException.class, () -> authService.authenticate(loginRequest));
    }

    @Test
    void updateProfile_Success_UpdatesUserAndStudent() {
        mockUser.setId(1);
        mockUser.setEmail("old@tift.edu");
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(mockUser));
        when(userRepository.findByEmail("new@tift.edu")).thenReturn(Optional.empty());

        com.tift.academic.entity.StudentEntity student = new com.tift.academic.entity.StudentEntity();
        student.setName("Old Name");
        student.setEmail("old@tift.edu");
        when(studentRepository.findByUsername("testuser")).thenReturn(Optional.of(student));

        com.tift.auth.dto.UpdateProfileDto dto = new com.tift.auth.dto.UpdateProfileDto("New Name", "new@tift.edu");
        authService.updateProfile("testuser", dto);

        assertEquals("new@tift.edu", mockUser.getEmail());
        assertEquals("New Name", student.getName());
        assertEquals("new@tift.edu", student.getEmail());
        verify(userRepository).save(mockUser);
        verify(studentRepository).save(student);
    }

    @Test
    void updateProfile_EmailConflict_ThrowsIllegalArgumentException() {
        mockUser.setId(1);
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(mockUser));

        User otherUser = new User();
        otherUser.setId(2);
        otherUser.setEmail("conflict@tift.edu");
        when(userRepository.findByEmail("conflict@tift.edu")).thenReturn(Optional.of(otherUser));

        com.tift.auth.dto.UpdateProfileDto dto = new com.tift.auth.dto.UpdateProfileDto("Test", "conflict@tift.edu");
        assertThrows(IllegalArgumentException.class, () -> authService.updateProfile("testuser", dto));
    }
}
