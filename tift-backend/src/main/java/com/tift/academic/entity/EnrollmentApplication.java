package com.tift.academic.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(
    name = "\"EnrollmentApplication\"",
    indexes = {
        @Index(name = "idx_enrollment_status", columnList = "status"),
        @Index(name = "idx_enrollment_class", columnList = "class")
    }
)
public class EnrollmentApplication {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false)
    private String username;

    @Column(nullable = false)
    private String description;

    @Column(name = "\"class\"", nullable = false)
    @JsonProperty("class")
    private String className;

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private String status; // "pending", "accepted", "rejected"

    @Column(name = "\"createdAt\"", nullable = false, updatable = false)
    private java.time.LocalDateTime createdAt = java.time.LocalDateTime.now();

    // Getters and setters
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    @JsonProperty("class")
    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
