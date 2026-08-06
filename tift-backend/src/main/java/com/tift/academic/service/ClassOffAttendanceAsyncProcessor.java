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
import java.util.List;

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
        for (StudentEntity student : students) {
            boolean exists = attendanceRecordRepository.findByStudentIdAndDate(student.getId(), cancellationDate).isPresent();
            if (!exists) {
                AttendanceRecordEntity record = new AttendanceRecordEntity();
                record.setStudent(student);
                record.setDate(cancellationDate);
                record.setStatus("CLASS_OFF");
                record.setRemarks("Class Off declared: " + reason);
                attendanceRecordRepository.save(record);
            }
        }
        log.info("Completed @Async class off processing for {} students in class {}", students.size(), className);
    }
}
