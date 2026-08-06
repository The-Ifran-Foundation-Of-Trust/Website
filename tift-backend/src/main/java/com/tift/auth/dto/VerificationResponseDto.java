package com.tift.auth.dto;

public class VerificationResponseDto {

    private Integer id;
    private String name;
    private String username;
    private String email;
    private String role;
    private String requestedClass;
    private String status;

    public VerificationResponseDto() {}

    public VerificationResponseDto(Integer id, String name, String username,
                                    String email, String role, String status) {
        this(id, name, username, email, role, null, status);
    }

    public VerificationResponseDto(Integer id, String name, String username,
                                    String email, String role, String requestedClass, String status) {
        this.id = id;
        this.name = name;
        this.username = username;
        this.email = email;
        this.role = role;
        this.requestedClass = requestedClass;
        this.status = status;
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

    public String getRequestedClass() { return requestedClass; }
    public void setRequestedClass(String requestedClass) { this.requestedClass = requestedClass; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
