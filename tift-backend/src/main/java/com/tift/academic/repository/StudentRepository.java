package com.tift.academic.repository;

import com.tift.academic.entity.StudentEntity;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<StudentEntity, Long> {

    // Fetch student profile along with all attendance records using JPA EntityGraph (1 query total)
    @EntityGraph(attributePaths = {"attendanceRecords"})
    Optional<StudentEntity> findByUsername(String username);

    // Eagerly load students in a class with their attendance using JOIN FETCH DISTINCT to avoid N+1 query problem and duplicate rows
    @Query("SELECT DISTINCT s FROM StudentEntity s LEFT JOIN FETCH s.attendanceRecords WHERE s.className = :className")
    List<StudentEntity> findByClassNameWithAttendance(@Param("className") String className);

    List<StudentEntity> findByClassName(String className);
}
