package com.tift.library.entity;

import com.tift.academic.entity.StudentEntity;
import jakarta.persistence.*;
import java.time.LocalDate;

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

    @Column(name = "\"createdAt\"", nullable = false, updatable = false)
    private java.time.LocalDateTime createdAt = java.time.LocalDateTime.now();

    // Getters and setters
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public StudentEntity getStudent() { return student; }
    public void setStudent(StudentEntity student) { this.student = student; }
    public LocalDate getVisitDate() { return visitDate; }
    public void setVisitDate(LocalDate visitDate) { this.visitDate = visitDate; }
    public Double getHoursStudied() { return hoursStudied; }
    public void setHoursStudied(Double hoursStudied) { this.hoursStudied = hoursStudied; }
}
