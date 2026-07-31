package com.tift.attendance.entity;

import com.tift.academic.entity.StudentEntity;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(
    name = "\"AttendanceRecord\"",
    uniqueConstraints = {
        @UniqueConstraint(name = "uc_student_date", columnNames = {"\"studentId\"", "date"})
    },
    indexes = {
        @Index(name = "idx_attendance_student_date", columnList = "\"studentId\", date")
    }
)
public class AttendanceRecordEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "\"studentId\"", nullable = false)
    private StudentEntity student;

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private String status; // "PRESENT", "ABSENT", "HOLIDAY"

    private String remarks;

    @Column(name = "\"createdAt\"", nullable = false, updatable = false)
    private java.time.LocalDateTime createdAt = java.time.LocalDateTime.now();

    public AttendanceRecordEntity() {}

    public AttendanceRecordEntity(StudentEntity student, LocalDate date, String status, String remarks) {
        this.student = student;
        this.date = date;
        this.status = status;
        this.remarks = remarks;
    }

    // Getters and setters
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public StudentEntity getStudent() { return student; }
    public void setStudent(StudentEntity student) { this.student = student; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
