package com.tift.academic.service;

import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.attendance.entity.AttendanceRecordEntity;
import com.tift.attendance.repository.AttendanceRecordRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class ClassOffAttendanceAsyncProcessor {

    private static final Logger log = LoggerFactory.getLogger(ClassOffAttendanceAsyncProcessor.class);

    private final StudentRepository studentRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;

    public ClassOffAttendanceAsyncProcessor(StudentRepository studentRepository,
                                             AttendanceRecordRepository attendanceRecordRepository) {
        this.studentRepository = studentRepository;
        this.attendanceRecordRepository = attendanceRecordRepository;
    }

    @Async
    @Transactional
    public void processClassOffAttendanceAsync(String className, LocalDate cancellationDate, String reason) {
        log.info("Starting @Async processing for class off: class={}, date={}", className, cancellationDate);
        List<StudentEntity> students = studentRepository.findByClassName(className);
        if (students.isEmpty()) {
            log.info("No students found in class {}", className);
            return;
        }

        List<Integer> studentIds = students.stream().map(StudentEntity::getId).toList();
        List<AttendanceRecordEntity> existingRecords = attendanceRecordRepository.findByStudentIdInAndDate(studentIds, cancellationDate);
        Set<Integer> existingStudentIds = existingRecords.stream()
                .map(r -> r.getStudent().getId())
                .collect(Collectors.toSet());

        List<AttendanceRecordEntity> recordsToSave = new ArrayList<>();
        for (StudentEntity student : students) {
            if (!existingStudentIds.contains(student.getId())) {
                AttendanceRecordEntity record = new AttendanceRecordEntity();
                record.setStudent(student);
                record.setDate(cancellationDate);
                record.setStatus("CLASS_OFF");
                record.setRemarks("Class Off declared: " + reason);
                recordsToSave.add(record);
            }
        }

        if (!recordsToSave.isEmpty()) {
            attendanceRecordRepository.saveAll(recordsToSave);
        }

        log.info("Completed @Async class off processing for {} students ({} records created) in class {}",
                students.size(), recordsToSave.size(), className);
    }
}
