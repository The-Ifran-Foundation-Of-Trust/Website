package com.tift.academic.repository;

import com.tift.academic.entity.ClassCancellation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ClassCancellationRepository extends JpaRepository<ClassCancellation, Integer> {

    Optional<ClassCancellation> findByClassNameAndCancellationDate(String className, LocalDate cancellationDate);

    boolean existsByClassNameAndCancellationDate(String className, LocalDate cancellationDate);

    List<ClassCancellation> findByCancellationDate(LocalDate cancellationDate);

    List<ClassCancellation> findByClassNameOrderByCancellationDateDesc(String className);

    List<ClassCancellation> findByClassNameAndCancellationDateBetween(String className, LocalDate startDate, LocalDate endDate);
}
