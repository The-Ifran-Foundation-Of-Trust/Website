package com.tift.library.repository;

import com.tift.library.entity.LibraryVisit;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface LibraryVisitRepository extends JpaRepository<LibraryVisit, Integer> {

    // Eagerly load library visits with student entity to prevent N+1 query problem
    @EntityGraph(attributePaths = {"student"})
    List<LibraryVisit> findByStudentId(Integer studentId);

    @Query("SELECT lv FROM LibraryVisit lv JOIN FETCH lv.student WHERE lv.id = :id")
    Optional<LibraryVisit> findByIdWithStudent(@Param("id") Integer id);

    // Task 3.7: idempotency check — one visit per student per day
    Optional<LibraryVisit> findByStudentIdAndVisitDate(Integer studentId, LocalDate visitDate);

    // Task 3.7: daily roster with student loaded (no N+1 on student access)
    @EntityGraph(attributePaths = {"student"})
    List<LibraryVisit> findByVisitDate(LocalDate visitDate);

    // Task 3.7: student study session history ordered newest first
    List<LibraryVisit> findByStudentIdOrderByVisitDateDesc(Integer studentId);

    // S9 Fix: full date range query for accurate rank and monthly stats
    @EntityGraph(attributePaths = {"student"})
    List<LibraryVisit> findByVisitDateBetween(LocalDate startDate, LocalDate endDate);

    // Scalar aggregation query for leaderboard calculations (prevents entity graph loads)
    @Query("SELECT lv.student.id, SUM(COALESCE(lv.hoursStudied, 0.0)), COUNT(lv.id) FROM LibraryVisit lv WHERE lv.visitDate BETWEEN :startDate AND :endDate GROUP BY lv.student.id")
    List<Object[]> findLeaderboardStatsByDateBetween(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    // Active open session query
    Optional<LibraryVisit> findFirstByStudentIdAndCheckOutTimeIsNullOrderByCreatedAtDesc(Integer studentId);

    void deleteByStudentId(Integer studentId);
}
