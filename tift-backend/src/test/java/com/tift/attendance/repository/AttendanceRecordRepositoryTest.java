package com.tift.attendance.repository;

import com.tift.academic.entity.ClassCancellation;
import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.ClassCancellationRepository;
import com.tift.academic.repository.StudentRepository;
import com.tift.attendance.entity.AttendanceRecordEntity;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@ActiveProfiles("test")
class AttendanceRecordRepositoryTest {

    @Autowired
    private AttendanceRecordRepository attendanceRecordRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private ClassCancellationRepository classCancellationRepository;

    @Test
    @DisplayName("findByStudentIdInAndDateBetween - Successfully bulk fetches attendance records across date range")
    void findByStudentIdInAndDateBetween_Success() {
        StudentEntity s1 = new StudentEntity();
        s1.setName("Student One");
        s1.setUsername("student_1");
        s1.setEmail("s1@tift.edu");
        s1.setClassName("Class VI");
        s1.setRollNo("6-01");
        studentRepository.save(s1);

        StudentEntity s2 = new StudentEntity();
        s2.setName("Student Two");
        s2.setUsername("student_2");
        s2.setEmail("s2@tift.edu");
        s2.setClassName("Class VI");
        s2.setRollNo("6-02");
        studentRepository.save(s2);

        LocalDate d1 = LocalDate.of(2026, 9, 21);
        LocalDate d2 = LocalDate.of(2026, 9, 22);

        attendanceRecordRepository.save(new AttendanceRecordEntity(s1, d1, "PRESENT", null));
        attendanceRecordRepository.save(new AttendanceRecordEntity(s1, d2, "ABSENT", null));
        attendanceRecordRepository.save(new AttendanceRecordEntity(s2, d1, "PRESENT", null));

        List<AttendanceRecordEntity> records = attendanceRecordRepository.findByStudentIdInAndDateBetween(
                List.of(s1.getId(), s2.getId()),
                d1,
                d2
        );

        assertNotNull(records);
        assertEquals(3, records.size());
    }

    @Test
    @DisplayName("findByClassNameAndCancellationDateBetween - Bulk fetches cancellations across date range")
    void findByClassNameAndCancellationDateBetween_Success() {
        ClassCancellation c1 = new ClassCancellation("Class VI", LocalDate.of(2026, 9, 25), "Sports Day", "teacher1");
        ClassCancellation c2 = new ClassCancellation("Class VI", LocalDate.of(2026, 9, 28), "Staff Meeting", "teacher1");
        ClassCancellation cOther = new ClassCancellation("Class IX", LocalDate.of(2026, 9, 25), "Class IX Only", "teacher2");

        classCancellationRepository.save(c1);
        classCancellationRepository.save(c2);
        classCancellationRepository.save(cOther);

        List<ClassCancellation> results = classCancellationRepository.findByClassNameAndCancellationDateBetween(
                "Class VI",
                LocalDate.of(2026, 9, 20),
                LocalDate.of(2026, 9, 30)
        );

        assertNotNull(results);
        assertEquals(2, results.size());
        assertTrue(results.stream().allMatch(c -> "Class VI".equals(c.getClassName())));
    }
}
