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

    @Test
    @DisplayName("findByClassName - Does not trigger N+1 by verifying EntityGraph initialization")
    void findByClassName_NoNPlusOne_Success() {
        StudentEntity student = new StudentEntity();
        student.setName("Class Name Test");
        student.setUsername("class_user");
        student.setEmail("class@tift.edu");
        student.setClassName("Class XI");
        student.setRollNo("XI-01");
        AttendanceRecordEntity record = new AttendanceRecordEntity(student, LocalDate.now(), "PRESENT", "On time");
        student.getAttendanceRecords().add(record);
        studentRepository.save(student);

        List<StudentEntity> found = studentRepository.findByClassName("Class XI");

        assertEquals(1, found.size());
        assertTrue(org.hibernate.Hibernate.isInitialized(found.get(0).getAttendanceRecords()), "Attendance records should be fetched via EntityGraph, preventing N+1");
    }
    @Test
    @DisplayName("findAllForLeaderboard - Strictly isolates library students and excludes academic students")
    void findAllForLeaderboard_NoAttendanceFetch_Success() {
        StudentEntity libStudent = new StudentEntity();
        libStudent.setName("Library Leaderboard Member");
        libStudent.setUsername("lib_leader_user");
        libStudent.setEmail("liblead@tift.edu");
        libStudent.setClassName("Library");
        libStudent.setRollNo("LIB-01");
        studentRepository.save(libStudent);

        StudentEntity academicStudent = new StudentEntity();
        academicStudent.setName("Academic Class VI Student");
        academicStudent.setUsername("academic_vi_user");
        academicStudent.setEmail("academic6@tift.edu");
        academicStudent.setClassName("Class VI");
        academicStudent.setRollNo("VI-01");
        studentRepository.save(academicStudent);

        List<Object[]> leaderboard = studentRepository.findAllForLeaderboard();

        assertFalse(leaderboard.isEmpty());
        // Library student must be present
        Object[] foundLib = leaderboard.stream()
                .filter(row -> "lib_leader_user".equals(row[2]))
                .findFirst()
                .orElseThrow();
        assertEquals("Library Leaderboard Member", foundLib[1]);

        // Academic student must NOT be present (domain isolation)
        boolean academicPresent = leaderboard.stream()
                .anyMatch(row -> "academic_vi_user".equals(row[2]));
        assertFalse(academicPresent, "Academic students must be excluded from library leaderboard query");
    }

    @Test
    @DisplayName("findByClassNameOrderByRollNoAsc - Orders students by roll number ascending")
    void findByClassNameOrderByRollNoAsc_Success() {
        StudentEntity s2 = new StudentEntity();
        s2.setName("Second Student");
        s2.setUsername("user_2");
        s2.setEmail("user2@tift.edu");
        s2.setClassName("Class VI");
        s2.setRollNo("6-02");
        studentRepository.save(s2);

        StudentEntity s1 = new StudentEntity();
        s1.setName("First Student");
        s1.setUsername("user_1");
        s1.setEmail("user1@tift.edu");
        s1.setClassName("Class VI");
        s1.setRollNo("6-01");
        studentRepository.save(s1);

        List<StudentEntity> ordered = studentRepository.findByClassNameOrderByRollNoAsc("Class VI");
        assertNotNull(ordered);
        assertTrue(ordered.size() >= 2);

        // Find index of s1 and s2
        int idx1 = -1, idx2 = -1;
        for (int i = 0; i < ordered.size(); i++) {
            if ("6-01".equals(ordered.get(i).getRollNo())) idx1 = i;
            if ("6-02".equals(ordered.get(i).getRollNo())) idx2 = i;
        }
        assertTrue(idx1 >= 0 && idx2 >= 0);
        assertTrue(idx1 < idx2, "6-01 must appear before 6-02");
    }
}
