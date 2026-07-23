package com.tift.academic.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class StudentDto {

    private Integer id;
    private String rollNo;

    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Username is required")
    private String username;

    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;

    @NotBlank(message = "Class is required")
    @JsonProperty("class")
    private String className;

    public StudentDto() {}

    public StudentDto(Integer id, String rollNo, String name, String username, String email, String className) {
        this.id = id;
        this.rollNo = rollNo;
        this.name = name;
        this.username = username;
        this.email = email;
        this.className = className;
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getRollNo() { return rollNo; }
    public void setRollNo(String rollNo) { this.rollNo = rollNo; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    @JsonProperty("class")
    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }
}
