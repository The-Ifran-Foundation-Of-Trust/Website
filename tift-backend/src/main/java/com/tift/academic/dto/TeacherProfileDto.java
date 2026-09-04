package com.tift.academic.dto;

import java.util.List;

public class TeacherProfileDto {
    private Integer id;
    private String name;
    private String username;
    private String email;
    private String role;
    private List<String> assignedClasses;
    private String rollNo;

    public TeacherProfileDto() {}

    public TeacherProfileDto(Integer id, String name, String username, String email, String role, List<String> assignedClasses) {
        this(id, name, username, email, role, assignedClasses, id != null ? String.format("T-%02d", id) : "T-01");
    }

    public TeacherProfileDto(Integer id, String name, String username, String email, String role, List<String> assignedClasses, String rollNo) {
        this.id = id;
        this.name = name;
        this.username = username;
        this.email = email;
        this.role = role;
        this.assignedClasses = assignedClasses;
        this.rollNo = rollNo;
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

    public List<String> getAssignedClasses() { return assignedClasses; }
    public void setAssignedClasses(List<String> assignedClasses) { this.assignedClasses = assignedClasses; }

    public String getRollNo() {
        return rollNo != null ? rollNo : (id != null ? String.format("T-%02d", id) : "T-01");
    }
    public void setRollNo(String rollNo) { this.rollNo = rollNo; }
}
