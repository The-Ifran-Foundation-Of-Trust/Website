package com.tift.auth.service;

import com.tift.auth.dto.LoginRequest;
import com.tift.auth.dto.JwtResponse;
import com.tift.auth.entity.User;
import com.tift.auth.repository.UserRepository;
import com.tift.common.security.JwtTokenProvider;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AuthService {

    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;

    public AuthService(JwtTokenProvider jwtTokenProvider, PasswordEncoder passwordEncoder, UserRepository userRepository) {
        this.jwtTokenProvider = jwtTokenProvider;
        this.passwordEncoder = passwordEncoder;
        this.userRepository = userRepository;
    }

    public JwtResponse authenticate(LoginRequest credentials) {
        User user = userRepository.findByUsername(credentials.getUsername())
                .orElseThrow(() -> new BadCredentialsException("Invalid username or password"));

        if (!passwordEncoder.matches(credentials.getPassword(), user.getPassword())) {
            throw new BadCredentialsException("Invalid username or password");
        }

        if (!user.getRole().equalsIgnoreCase(credentials.getRole())) {
            throw new BadCredentialsException("Invalid role");
        }
        
        // Generate signed JWT token
        String token = jwtTokenProvider.generateToken(user.getUsername(), List.of(user.getRole()));
        return new JwtResponse(token);
    }
}
