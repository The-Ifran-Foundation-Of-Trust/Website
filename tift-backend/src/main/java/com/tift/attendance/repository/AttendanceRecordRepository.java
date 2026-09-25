package com.tift.attendance.repository;

import com.tift.attendance.entity.AttendanceRecordEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecordEntity, Integer> {
    Optional<AttendanceRecordEntity> findByStudentIdAndDate(Integer studentId, LocalDate date);
    List<AttendanceRecordEntity> findByStudentIdInAndDate(java.util.Collection<Integer> studentIds, LocalDate date);
    List<AttendanceRecordEntity> findByStudentIdAndDateBetween(Integer studentId, LocalDate startDate, LocalDate endDate);
    List<AttendanceRecordEntity> findByStudentIdInAndDateBetween(java.util.Collection<Integer> studentIds, LocalDate startDate, LocalDate endDate);
    List<AttendanceRecordEntity> findByDate(LocalDate date);
    List<AttendanceRecordEntity> findByDateBetween(LocalDate startDate, LocalDate endDate);
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("DELETE FROM AttendanceRecordEntity a WHERE a.student.id = :studentId")
    void deleteByStudentId(Integer studentId);
}
