package com.tift.auth.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    public EmailService(@Autowired(required = false) JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Async("taskExecutor")
    public void sendOtpEmail(String toEmail, String otpCode) {
        String subject = "TIFT Management Portal - Email Verification OTP";
        String text = "Your email verification OTP code is: " + otpCode + "\n\nThis code will expire in 10 minutes.";
        sendMail(toEmail, subject, text);
    }

    @Async("taskExecutor")
    public void sendApprovalEmail(String toEmail, String name) {
        String subject = "TIFT Registration Approved";
        String text = "Dear " + (name != null ? name : "User") + ",\n\nCongratulations! Your account registration request has been approved by the Admin.";
        sendMail(toEmail, subject, text);
    }

    @Async("taskExecutor")
    public void sendRejectionEmail(String toEmail, String name) {
        String subject = "TIFT Registration Status Update";
        String text = "Dear " + (name != null ? name : "User") + ",\n\nWe regret to inform you that your registration request was declined by the administrator.";
        sendMail(toEmail, subject, text);
    }

    @Async("taskExecutor")
    public void sendPasswordResetEmail(String toEmail, String token) {
        String subject = "TIFT Password Reset Request";
        String text = "You have requested a password reset. Your recovery token is:\n\n" + token + "\n\nThis token will expire in 15 minutes.";
        sendMail(toEmail, subject, text);
    }

    public void sendGenericEmail(String toEmail, String subject, String body) {
        sendMail(toEmail, subject, body);
    }

    private void sendMail(String to, String subject, String body) {
        if (to == null || to.isBlank()) {
            log.warn("Attempted to send email to null or blank recipient. Skipping.");
            return;
        }
        if (mailSender == null) {
            log.info("[MOCK MAIL SENDER] To: {} | Subject: {} | Body: {}", to, subject, body);
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            log.info("Email sent successfully to {}", to);
        } catch (Exception e) {
            log.warn("Failed to send email to {}: {}. Logging message content locally.", to, e.getMessage());
            log.info("[FALLBACK MAIL SENDER] To: {} | Subject: {} | Body: {}", to, subject, body);
        }
    }
}
