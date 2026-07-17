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

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<JwtResponse> login(@Valid @RequestBody LoginRequest credentials) {
        JwtResponse jwt = authService.authenticate(credentials);
        return ResponseEntity.ok(jwt);
    }
}
