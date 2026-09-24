package com.tift.auth.dto;

import jakarta.validation.constraints.Email;

public class UpdateProfileDto {

    private String name;

    @Email(message = "Invalid email format")
    private String email;

    public UpdateProfileDto() {}

    public UpdateProfileDto(String name, String email) {
        this.name = name;
        this.email = email;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
