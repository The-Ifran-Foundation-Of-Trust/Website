package com.tift.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class OtpVerifyDto {
    @NotBlank
    @Email
    private String email;

    @NotBlank
    private String otp;

    public OtpVerifyDto() {}

    public OtpVerifyDto(String email, String otp) {
        this.email = email;
        this.otp = otp;
    }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getOtp() { return otp; }
    public void setOtp(String otp) { this.otp = otp; }
}
