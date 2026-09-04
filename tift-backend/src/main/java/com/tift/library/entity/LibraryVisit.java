package com.tift.library.entity;

import com.tift.academic.entity.StudentEntity;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "\"LibraryVisit\"",
    uniqueConstraints = {
        @UniqueConstraint(name = "uc_student_visit_date", columnNames = {"\"studentId\"", "\"visitDate\""})
    },
    indexes = {
        @Index(name = "idx_library_visit_student_date", columnList = "\"studentId\", \"visitDate\"")
    }
)
public class LibraryVisit {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "\"studentId\"", nullable = false)
    private StudentEntity student;

    @Column(name = "\"visitDate\"", nullable = false)
    private LocalDate visitDate;

    @Column(name = "\"hoursStudied\"", nullable = false)
    private Double hoursStudied;

    @Column(name = "\"checkOutTime\"")
    private LocalDateTime checkOutTime;

    @Column(name = "\"durationMinutes\"")
    private Integer durationMinutes;

    @Column(name = "\"attended\"", nullable = false)
    private Boolean attended = false;

    @Column(name = "\"createdAt\"", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    // Getters and setters
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public StudentEntity getStudent() { return student; }
    public void setStudent(StudentEntity student) { this.student = student; }
    public LocalDate getVisitDate() { return visitDate; }
    public void setVisitDate(LocalDate visitDate) { this.visitDate = visitDate; }
    public Double getHoursStudied() { return hoursStudied; }
    public void setHoursStudied(Double hoursStudied) { this.hoursStudied = hoursStudied; }
    public java.time.LocalDateTime getCheckOutTime() { return checkOutTime; }
    public void setCheckOutTime(java.time.LocalDateTime checkOutTime) { this.checkOutTime = checkOutTime; }
    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
    public Boolean getAttended() { return attended; }
    public void setAttended(Boolean attended) { this.attended = attended; }
    public java.time.LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(java.time.LocalDateTime createdAt) { this.createdAt = createdAt; }
}
