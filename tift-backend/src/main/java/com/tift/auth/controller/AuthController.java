package com.tift.auth.controller;

import com.tift.auth.dto.LoginRequest;
import com.tift.auth.dto.JwtResponse;
import com.tift.auth.dto.RegistrationRequestDto;
import com.tift.auth.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;
    private final com.tift.auth.service.VerificationService verificationService;

    public AuthController(AuthService authService, com.tift.auth.service.VerificationService verificationService) {
        this.authService = authService;
        this.verificationService = verificationService;
    }

    @PostMapping("/login")
    public ResponseEntity<JwtResponse> login(@Valid @RequestBody LoginRequest credentials) {
        JwtResponse jwt = authService.authenticate(credentials);
        return ResponseEntity.ok(jwt);
    }

    @PostMapping("/register/teacher")
    public ResponseEntity<Map<String, Object>> registerTeacher(@Valid @RequestBody RegistrationRequestDto dto) {
        verificationService.register(dto.getName(), dto.getUsername(), dto.getEmail(), dto.getPassword(), "TEACHER");
        return ResponseEntity.ok(Map.of("success", true, "message", "Teacher registration request submitted successfully."));
    }

    @PostMapping("/register/library")
    public ResponseEntity<Map<String, Object>> registerLibrary(@Valid @RequestBody RegistrationRequestDto dto) {
        verificationService.register(dto.getName(), dto.getUsername(), dto.getEmail(), dto.getPassword(), "LIBRARY_STUDENT");
        return ResponseEntity.ok(Map.of("success", true, "message", "Library registration request submitted successfully."));
    }

    @PostMapping("/register/student")
    public ResponseEntity<Map<String, Object>> registerStudent(@Valid @RequestBody RegistrationRequestDto dto) {
        verificationService.register(dto.getName(), dto.getUsername(), dto.getEmail(), dto.getPassword(), "STUDENT", dto.getRequestedClass());
        return ResponseEntity.ok(Map.of("success", true, "message", "Student registration request submitted successfully."));
    }

    @PostMapping("/request-otp")
    public ResponseEntity<Map<String, Object>> requestOtp(@Valid @RequestBody com.tift.auth.dto.OtpRequestDto dto) {
        authService.requestOtp(dto.getEmail());
        return ResponseEntity.ok(Map.of("success", true, "message", "OTP verification code sent to your email address."));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<Map<String, Object>> verifyOtp(@Valid @RequestBody com.tift.auth.dto.OtpVerifyDto dto) {
        String token = authService.verifyOtpAndGenerateResetToken(dto.getEmail(), dto.getOtp());
        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Email verified successfully.",
            "token", token
        ));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, Object>> forgotPassword(@Valid @RequestBody com.tift.auth.dto.ForgotPasswordDto dto) {
        authService.forgotPassword(dto.getEmail());
        return ResponseEntity.ok(Map.of("success", true, "message", "Password reset token sent to your email address."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, Object>> resetPassword(@Valid @RequestBody com.tift.auth.dto.ResetPasswordDto dto) {
        authService.resetPassword(dto.getToken(), dto.getNewPassword());
        return ResponseEntity.ok(Map.of("success", true, "message", "Password reset successfully."));
    }

    @PutMapping("/password/change")
    public ResponseEntity<Map<String, Object>> changePassword(@Valid @RequestBody com.tift.auth.dto.UnifiedChangePasswordDto dto, java.security.Principal principal) {
        if (principal == null || principal.getName() == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Unauthenticated user."));
        }
        authService.changePassword(principal.getName(), dto.getCurrentPassword(), dto.getNewPassword());
        return ResponseEntity.ok(Map.of("success", true, "message", "Password changed successfully."));
    }

    @PutMapping("/profile")
    public ResponseEntity<Map<String, Object>> updateProfile(
            @Valid @RequestBody com.tift.auth.dto.UpdateProfileDto dto,
            java.security.Principal principal) {
        if (principal == null || principal.getName() == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Unauthenticated user."));
        }
        authService.updateProfile(principal.getName(), dto);
        return ResponseEntity.ok(Map.of("success", true, "message", "Profile updated successfully."));
    }
}
