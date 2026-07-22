package com.tift.attendance.service;

import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.attendance.entity.AttendanceRecordEntity;
import com.tift.attendance.repository.AttendanceRecordRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AttendanceService {

    private final AttendanceRecordRepository attendanceRecordRepository;
    private final StudentRepository studentRepository;

    public AttendanceService(AttendanceRecordRepository attendanceRecordRepository,
                             StudentRepository studentRepository) {
        this.attendanceRecordRepository = attendanceRecordRepository;
        this.studentRepository = studentRepository;
    }

    @Transactional
    public void saveBatchAttendance(LocalDate date, Map<Long, String> studentStatusMap) {
        if (studentStatusMap == null || studentStatusMap.isEmpty()) {
            return;
        }

        Set<Long> studentIds = studentStatusMap.keySet();

        Map<Long, StudentEntity> studentMap = studentRepository.findAllById(studentIds).stream()
                .collect(Collectors.toMap(StudentEntity::getId, s -> s));

        Map<Long, AttendanceRecordEntity> existingRecordMap = attendanceRecordRepository.findByStudentIdInAndDate(studentIds, date).stream()
                .collect(Collectors.toMap(r -> r.getStudent().getId(), r -> r));

        List<AttendanceRecordEntity> recordsToSave = new ArrayList<>();

        for (Map.Entry<Long, String> entry : studentStatusMap.entrySet()) {
            Long studentId = entry.getKey();
            String status = entry.getValue();

            StudentEntity student = studentMap.get(studentId);
            if (student == null) {
                throw new EntityNotFoundException("Student not found: " + studentId);
            }

            AttendanceRecordEntity record = existingRecordMap.get(studentId);
            if (record == null) {
                record = new AttendanceRecordEntity(student, date, status, null);
            } else {
                record.setStatus(status);
            }

            recordsToSave.add(record);
        }

        attendanceRecordRepository.saveAll(recordsToSave);
    }

    @Transactional(readOnly = true)
    public List<AttendanceRecordEntity> getCalendarForAuthenticatedStudent(Long studentId, LocalDate startDate, LocalDate endDate) {
        return attendanceRecordRepository.findByStudentIdAndDateBetween(studentId, startDate, endDate);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getCalendarDtoForStudent(String username, LocalDate startDate, LocalDate endDate) {
        StudentEntity student = studentRepository.findByUsername(username)
                .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Student not found: " + username));

        return attendanceRecordRepository.findByStudentIdAndDateBetween(student.getId(), startDate, endDate)
                .stream()
                .map(r -> Map.<String, Object>of(
                        "day", r.getDate().getDayOfMonth(),
                        "status", r.getStatus().toLowerCase()
                ))
                .collect(Collectors.toList());
    }
}
