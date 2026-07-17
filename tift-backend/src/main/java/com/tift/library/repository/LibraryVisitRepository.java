package com.tift.library.repository;

import com.tift.library.entity.LibraryVisit;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface LibraryVisitRepository extends JpaRepository<LibraryVisit, Long> {

    // Eagerly load library visits with student entity relation to prevent N+1 query problem
    @EntityGraph(attributePaths = {"student"})
    List<LibraryVisit> findByStudentId(Long studentId);

    @Query("SELECT lv FROM LibraryVisit lv JOIN FETCH lv.student WHERE lv.id = :id")
    Optional<LibraryVisit> findByIdWithStudent(@Param("id") Long id);
}
