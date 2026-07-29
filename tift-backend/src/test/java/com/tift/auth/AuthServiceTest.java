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
    void authenticate_UserNotFound() {
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.empty());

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
}
