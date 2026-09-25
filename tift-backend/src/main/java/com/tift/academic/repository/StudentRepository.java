package com.tift.academic.repository;

import com.tift.academic.entity.StudentEntity;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<StudentEntity, Integer> {

    Optional<StudentEntity> findByUsername(String username);

    // Eagerly load class students with attendance using JOIN FETCH DISTINCT to avoid N+1 and duplicate rows
    @Query("SELECT DISTINCT s FROM StudentEntity s LEFT JOIN FETCH s.attendanceRecords WHERE s.className = :className")
    List<StudentEntity> findByClassNameWithAttendance(@Param("className") String className);

    List<StudentEntity> findByClassName(String className);
    List<StudentEntity> findByClassNameOrderByRollNoAsc(String className);

    long countByClassName(String className);
    long countByClassNameIn(List<String> classNames);

    boolean existsByRollNo(String rollNo);

    @Override
    @EntityGraph(attributePaths = {"attendanceRecords"})
    List<StudentEntity> findAll();

    @Query("SELECT s.id, s.name, s.username, s.className, s.rollNo FROM StudentEntity s WHERE s.className = 'Library' OR s.rollNo LIKE 'LIB-%' OR s.username IN (SELECT u.username FROM User u WHERE u.role = 'LIBRARY_STUDENT')")
    List<Object[]> findAllForLeaderboard();
}
