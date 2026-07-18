package com.tift.auth.controller;

import com.tift.auth.dto.LoginRequest;
import com.tift.auth.dto.JwtResponse;
import com.tift.auth.dto.RegistrationRequestDto;
import com.tift.auth.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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
    public ResponseEntity<String> registerTeacher(@Valid @RequestBody RegistrationRequestDto dto) {
        verificationService.register(dto.getName(), dto.getUsername(), dto.getEmail(), dto.getPassword(), "TEACHER");
        return ResponseEntity.ok("Teacher registration request submitted successfully.");
    }

    @PostMapping("/register/library")
    public ResponseEntity<String> registerLibrary(@Valid @RequestBody RegistrationRequestDto dto) {
        verificationService.register(dto.getName(), dto.getUsername(), dto.getEmail(), dto.getPassword(), "LIBRARY_STAFF");
        return ResponseEntity.ok("Library staff registration request submitted successfully.");
    }

    @PostMapping("/register/student")
    public ResponseEntity<String> registerStudent(@Valid @RequestBody RegistrationRequestDto dto) {
        verificationService.register(dto.getName(), dto.getUsername(), dto.getEmail(), dto.getPassword(), "STUDENT");
        return ResponseEntity.ok("Student registration request submitted successfully.");
    }
}
