package com.tift.academic.entity;

import com.tift.attendance.entity.AttendanceRecordEntity;
import com.tift.library.entity.LibraryVisit;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.Set;
import java.util.HashSet;

@Entity
@Table(
    name = "\"Student\"",
    indexes = {
        @Index(name = "idx_student_class", columnList = "class")
    }
)
public class StudentEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "\"rollNo\"", unique = true)
    private String rollNo;

    @Column(nullable = false)
    private String name;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(name = "class", nullable = false)
    private String className;

    @Column(name = "\"createdAt\"", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "student", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private Set<AttendanceRecordEntity> attendanceRecords = new HashSet<>();

    @OneToMany(mappedBy = "student", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private Set<LibraryVisit> libraryVisits = new HashSet<>();

    // Getters and setters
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
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public Set<AttendanceRecordEntity> getAttendanceRecords() { return attendanceRecords; }
    public void setAttendanceRecords(Set<AttendanceRecordEntity> attendanceRecords) { this.attendanceRecords = attendanceRecords; }
    public Set<LibraryVisit> getLibraryVisits() { return libraryVisits; }
    public void setLibraryVisits(Set<LibraryVisit> libraryVisits) { this.libraryVisits = libraryVisits; }
}
