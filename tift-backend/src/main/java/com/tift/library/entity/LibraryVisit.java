package com.tift.library.entity;

import com.tift.academic.entity.StudentEntity;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(
    name = "LibraryVisit",
    uniqueConstraints = {
        @UniqueConstraint(name = "uc_student_visit_date", columnNames = {"student_id", "visitDate"})
    },
    indexes = {
        @Index(name = "idx_library_visit_student_date", columnList = "student_id, visitDate")
    }
)
public class LibraryVisit {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private StudentEntity student;

    @Column(nullable = false)
    private LocalDate visitDate;

    @Column(nullable = false)
    private Double hoursStudied;

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public StudentEntity getStudent() { return student; }
    public void setStudent(StudentEntity student) { this.student = student; }
    public LocalDate getVisitDate() { return visitDate; }
    public void setVisitDate(LocalDate visitDate) { this.visitDate = visitDate; }
    public Double getHoursStudied() { return hoursStudied; }
    public void setHoursStudied(Double hoursStudied) { this.hoursStudied = hoursStudied; }
}
