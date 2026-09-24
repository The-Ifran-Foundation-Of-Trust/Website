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
    private final com.tift.auth.repository.OtpVerificationRepository otpVerificationRepository;
    private final com.tift.auth.repository.PasswordResetTokenRepository passwordResetTokenRepository;
    private final EmailService emailService;
    private final com.tift.academic.repository.StudentRepository studentRepository;

    public AuthService(JwtTokenProvider jwtTokenProvider,
                       PasswordEncoder passwordEncoder,
                       UserRepository userRepository,
                       com.tift.auth.repository.OtpVerificationRepository otpVerificationRepository,
                       com.tift.auth.repository.PasswordResetTokenRepository passwordResetTokenRepository,
                       EmailService emailService,
                       com.tift.academic.repository.StudentRepository studentRepository) {
        this.jwtTokenProvider = jwtTokenProvider;
        this.passwordEncoder = passwordEncoder;
        this.userRepository = userRepository;
        this.otpVerificationRepository = otpVerificationRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.emailService = emailService;
        this.studentRepository = studentRepository;
    }

    public JwtResponse authenticate(LoginRequest credentials) {
        User user = userRepository.findByUsername(credentials.getUsername())
                .or(() -> userRepository.findByEmail(credentials.getUsername()))
                .orElseThrow(() -> new BadCredentialsException("Invalid username or password"));

        if (!passwordEncoder.matches(credentials.getPassword(), user.getPassword())) {
            throw new BadCredentialsException("Invalid username or password");
        }

        if (!user.isActive()) {
            throw new BadCredentialsException("Account is disabled or deactivated");
        }

        if (!user.getRole().equalsIgnoreCase(credentials.getRole())) {
            throw new BadCredentialsException("Invalid role");
        }
        
        // Generate signed JWT token
        String token = jwtTokenProvider.generateToken(user.getUsername(), List.of(user.getRole()));
        return new JwtResponse(token);
    }

    @org.springframework.transaction.annotation.Transactional
    public void requestOtp(String email) {
        String otpCode = String.format("%06d", new java.security.SecureRandom().nextInt(1000000));
        java.time.LocalDateTime expiresAt = java.time.LocalDateTime.now().plusMinutes(10);

        com.tift.auth.entity.OtpVerification otp = otpVerificationRepository.findByEmail(email)
                .orElse(new com.tift.auth.entity.OtpVerification());

        otp.setEmail(email);
        otp.setOtpCode(otpCode);
        otp.setExpiresAt(expiresAt);
        otp.setVerified(false);
        otpVerificationRepository.save(otp);

        emailService.sendOtpEmail(email, otpCode);
    }

    @org.springframework.transaction.annotation.Transactional
    public void verifyOtp(String email, String otpCode) {
        com.tift.auth.entity.OtpVerification otp = otpVerificationRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired OTP code"));

        if (!otp.getOtpCode().equals(otpCode) || otp.getExpiresAt().isBefore(java.time.LocalDateTime.now())) {
            throw new IllegalArgumentException("Invalid or expired OTP code");
        }

        otp.setVerified(true);
        otpVerificationRepository.save(otp);
    }

    @org.springframework.transaction.annotation.Transactional
    public String verifyOtpAndGenerateResetToken(String email, String otpCode) {
        verifyOtp(email, otpCode);

        String resetToken = java.util.UUID.randomUUID().toString();
        java.time.LocalDateTime expiresAt = java.time.LocalDateTime.now().plusMinutes(15);

        com.tift.auth.entity.PasswordResetToken prt = passwordResetTokenRepository.findByEmail(email)
                .orElse(new com.tift.auth.entity.PasswordResetToken());

        prt.setEmail(email);
        prt.setToken(resetToken);
        prt.setExpiresAt(expiresAt);
        prt.setUsed(false);
        passwordResetTokenRepository.save(prt);

        return resetToken;
    }

    @org.springframework.transaction.annotation.Transactional
    public void forgotPassword(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("No account registered with provided email address"));

        // Dispatch 6-digit OTP code to user's email
        requestOtp(email);

        String resetToken = java.util.UUID.randomUUID().toString();
        java.time.LocalDateTime expiresAt = java.time.LocalDateTime.now().plusMinutes(15);

        com.tift.auth.entity.PasswordResetToken prt = passwordResetTokenRepository.findByEmail(email)
                .orElse(new com.tift.auth.entity.PasswordResetToken());

        prt.setEmail(email);
        prt.setToken(resetToken);
        prt.setExpiresAt(expiresAt);
        prt.setUsed(false);
        passwordResetTokenRepository.save(prt);

        emailService.sendPasswordResetEmail(email, resetToken);
    }

    @org.springframework.transaction.annotation.Transactional
    public void resetPassword(String resetToken, String newPassword) {
        com.tift.auth.entity.PasswordResetToken prt = passwordResetTokenRepository.findByToken(resetToken)
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired password reset token"));

        if (prt.isUsed() || prt.getExpiresAt().isBefore(java.time.LocalDateTime.now())) {
            throw new IllegalArgumentException("Invalid or expired password reset token");
        }

        User user = userRepository.findByEmail(prt.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("User account not found"));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        prt.setUsed(true);
        passwordResetTokenRepository.save(prt);
    }

    @org.springframework.transaction.annotation.Transactional
    public void changePassword(String username, String currentPassword, String newPassword) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User account not found for username: " + username));

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new IllegalArgumentException("Invalid current password");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    @org.springframework.transaction.annotation.Transactional
    public void updateProfile(String username, com.tift.auth.dto.UpdateProfileDto dto) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("User not found: " + username));

        if (dto.getEmail() != null && !dto.getEmail().isBlank()) {
            java.util.Optional<User> existingUser = userRepository.findByEmail(dto.getEmail());
            if (existingUser.isPresent() && !existingUser.get().getId().equals(user.getId())) {
                throw new IllegalArgumentException("Email is already registered with another account");
            }
            user.setEmail(dto.getEmail());
        }

        userRepository.save(user);

        java.util.Optional<com.tift.academic.entity.StudentEntity> studentOpt = studentRepository.findByUsername(username);
        if (studentOpt.isPresent()) {
            com.tift.academic.entity.StudentEntity student = studentOpt.get();
            if (dto.getName() != null && !dto.getName().isBlank()) {
                student.setName(dto.getName());
            }
            if (dto.getEmail() != null && !dto.getEmail().isBlank()) {
                student.setEmail(dto.getEmail());
            }
            studentRepository.save(student);
        }
    }
}
