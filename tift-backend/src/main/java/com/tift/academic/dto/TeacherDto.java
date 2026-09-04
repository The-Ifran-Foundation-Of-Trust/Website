package com.tift.academic.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.util.List;

public class TeacherDto {
    private Integer id;

    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Username is required")
    private String username;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    private String role;
    private String rollNo;
    private List<String> assignedClasses;

    public TeacherDto() {}

    public TeacherDto(Integer id, String name, String username, String email, String role) {
        this(id, name, username, email, role, id != null ? String.format("T-%02d", id) : "T-01");
    }

    public TeacherDto(Integer id, String name, String username, String email, String role, String rollNo) {
        this(id, name, username, email, role, rollNo, List.of("Class VI", "Class IX", "Class XI"));
    }

    public TeacherDto(Integer id, String name, String username, String email, String role, String rollNo, List<String> assignedClasses) {
        this.id = id;
        this.name = name;
        this.username = username;
        this.email = email;
        this.role = role;
        this.rollNo = rollNo;
        this.assignedClasses = assignedClasses;
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getRollNo() {
        return rollNo != null ? rollNo : (id != null ? String.format("T-%02d", id) : "T-01");
    }
    public void setRollNo(String rollNo) { this.rollNo = rollNo; }

    public List<String> getAssignedClasses() { return assignedClasses; }
    public void setAssignedClasses(List<String> assignedClasses) { this.assignedClasses = assignedClasses; }
}
