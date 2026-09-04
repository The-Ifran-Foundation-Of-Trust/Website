package com.tift.library.repository;

import com.tift.library.entity.LibraryOperatingSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface LibraryOperatingScheduleRepository extends JpaRepository<LibraryOperatingSchedule, Integer> {
    Optional<LibraryOperatingSchedule> findFirstByOrderByIdAsc();
}
