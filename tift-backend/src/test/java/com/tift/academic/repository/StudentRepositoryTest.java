package com.tift.academic.repository;

import com.tift.academic.entity.StudentEntity;
import com.tift.attendance.entity.AttendanceRecordEntity;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@ActiveProfiles("test")
class StudentRepositoryTest {

    @Autowired
    private StudentRepository studentRepository;

    @Test
    @DisplayName("findByUsername - Successfully loads student with @EntityGraph")
    void findByUsername_WithEntityGraph_Success() {
        StudentEntity student = new StudentEntity();
        student.setName("Slice Test Student");
        student.setUsername("slice_user");
        student.setEmail("slice@tift.edu");
        student.setClassName("Class X");
        student.setRollNo("X-01");
        AttendanceRecordEntity record = new AttendanceRecordEntity(student, LocalDate.now(), "PRESENT", "Regular");
        student.getAttendanceRecords().add(record);
        studentRepository.save(student);

        Optional<StudentEntity> found = studentRepository.findByUsername("slice_user");

        assertTrue(found.isPresent());
        assertEquals("Slice Test Student", found.get().getName());
        assertEquals(1, found.get().getAttendanceRecords().size());
    }

    @Test
    @DisplayName("findByClassNameWithAttendance - Uses DISTINCT to prevent Cartesian product duplicates")
    void findByClassNameWithAttendance_DistinctQuery_Success() {
        StudentEntity student = new StudentEntity();
        student.setName("Distinct Student");
        student.setUsername("distinct_user");
        student.setEmail("distinct@tift.edu");
        student.setClassName("Class IX");
        student.setRollNo("IX-01");

        AttendanceRecordEntity record1 = new AttendanceRecordEntity(student, LocalDate.now(), "PRESENT", "On time");
        AttendanceRecordEntity record2 = new AttendanceRecordEntity(student, LocalDate.now().minusDays(1), "PRESENT", "On time");
        student.getAttendanceRecords().add(record1);
        student.getAttendanceRecords().add(record2);

        studentRepository.save(student);

        List<StudentEntity> students = studentRepository.findByClassNameWithAttendance("Class IX");

        assertEquals(1, students.size());
        assertEquals("distinct_user", students.get(0).getUsername());
        assertEquals(2, students.get(0).getAttendanceRecords().size());
    }
}
