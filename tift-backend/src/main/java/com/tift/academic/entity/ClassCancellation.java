package com.tift.academic.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "class_cancellations",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_class_cancellation_date", columnNames = {"\"className\"", "\"cancellationDate\""})
    }
)
public class ClassCancellation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "\"className\"", nullable = false)
    private String className;

    @Column(name = "\"cancellationDate\"", nullable = false)
    private LocalDate cancellationDate;

    @Column(nullable = false)
    private String reason;

    @Column(name = "\"declaredByTeacherUsername\"", nullable = false)
    private String declaredByTeacherUsername;

    @Column(name = "\"createdAt\"", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public ClassCancellation() {}

    public ClassCancellation(String className, LocalDate cancellationDate, String reason, String declaredByTeacherUsername) {
        this.className = className;
        this.cancellationDate = cancellationDate;
        this.reason = reason;
        this.declaredByTeacherUsername = declaredByTeacherUsername;
        this.createdAt = LocalDateTime.now();
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public LocalDate getCancellationDate() { return cancellationDate; }
    public void setCancellationDate(LocalDate cancellationDate) { this.cancellationDate = cancellationDate; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getDeclaredByTeacherUsername() { return declaredByTeacherUsername; }
    public void setDeclaredByTeacherUsername(String declaredByTeacherUsername) { this.declaredByTeacherUsername = declaredByTeacherUsername; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
