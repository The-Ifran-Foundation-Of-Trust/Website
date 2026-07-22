package com.tift.attendance.repository;

import com.tift.attendance.entity.AttendanceRecordEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecordEntity, Long> {
    Optional<AttendanceRecordEntity> findByStudentIdAndDate(Long studentId, LocalDate date);
    List<AttendanceRecordEntity> findByStudentIdInAndDate(java.util.Collection<Long> studentIds, LocalDate date);
    List<AttendanceRecordEntity> findByStudentIdAndDateBetween(Long studentId, LocalDate startDate, LocalDate endDate);
}
