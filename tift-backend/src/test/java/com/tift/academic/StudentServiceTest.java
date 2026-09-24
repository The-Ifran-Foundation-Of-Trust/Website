package com.tift.academic;

import com.tift.academic.dto.StudentDto;
import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.academic.service.StudentService;
import com.tift.attendance.repository.AttendanceRecordRepository;
import com.tift.auth.entity.User;
import com.tift.auth.repository.UserRepository;
import com.tift.library.repository.LibraryVisitRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private AttendanceRecordRepository attendanceRecordRepository;

    @Mock
    private LibraryVisitRepository libraryVisitRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private StudentService studentService;

    @Test
    void updateStudent_DuplicateEmail_ThrowsIllegalArgumentException() {
        StudentEntity student = new StudentEntity();
        student.setId(1);
        student.setUsername("student1");
        student.setEmail("student1@tift.edu");

        User existingOtherUser = new User("otheruser", "pwd", "STUDENT", "taken@tift.edu");

        when(studentRepository.findById(1)).thenReturn(Optional.of(student));
        when(userRepository.findByEmail("taken@tift.edu")).thenReturn(Optional.of(existingOtherUser));

        StudentDto updateDto = new StudentDto(1, "R-101", "Student One", "student1", "taken@tift.edu", "10-A");

        assertThrows(IllegalArgumentException.class, () -> studentService.updateStudent(1, updateDto));
    }

    @Test
    void deleteStudent_CascadingCleanup_Success() {
        StudentEntity student = new StudentEntity();
        student.setId(1);
        student.setUsername("student1");

        User user = new User("student1", "pwd", "STUDENT");

        when(studentRepository.findById(1)).thenReturn(Optional.of(student));
        when(userRepository.findByUsername("student1")).thenReturn(Optional.of(user));

        studentService.deleteStudent(1);

        verify(attendanceRecordRepository).deleteByStudentId(1);
        verify(libraryVisitRepository).deleteByStudentId(1);
        verify(studentRepository).delete(student);
        verify(userRepository).delete(user);
    }

    @Test
    void getAdminDashboardStats_Success() {
        when(userRepository.countByRoleAndActiveTrue("TEACHER")).thenReturn(5L);
        when(studentRepository.countByClassNameIn(java.util.List.of("Class VI", "Class IX", "Class XI"))).thenReturn(100L);
        when(userRepository.countByRole("LIBRARY_STAFF")).thenReturn(2L);
        when(userRepository.countByRole("LIBRARY_STUDENT")).thenReturn(10L);
        when(attendanceRecordRepository.findByDate(any())).thenReturn(java.util.List.of());

        var stats = studentService.getAdminDashboardStats();

        assertNotNull(stats);
        assertEquals(5L, stats.getTotalTeachers());
        assertEquals(100L, stats.getTotalStudents());
        assertEquals(12L, stats.getLibraryStudents());
        assertEquals(0.0, stats.getAttendanceTodayPercentage());
    }

    @Test
    void getStudentsByClassForTeacher_InvalidTeacher_ThrowsEntityNotFoundException() {
        when(userRepository.findByUsername("nonexistent")).thenReturn(Optional.empty());

        assertThrows(jakarta.persistence.EntityNotFoundException.class, () ->
                studentService.getStudentsByClassForTeacher("10-A", "nonexistent")
        );
    }

    @Test
    void getDashboardStats_Success() {
        StudentEntity student = new StudentEntity();
        student.setId(1);
        student.setName("Student One");
        student.setClassName("10-A");
        student.setUsername("student1");

        when(studentRepository.findByUsername("student1")).thenReturn(Optional.of(student));
        when(attendanceRecordRepository.findByStudentIdAndDateBetween(eq(1), any(), any()))
                .thenReturn(java.util.List.of());

        var stats = studentService.getDashboardStats("student1");

        assertNotNull(stats);
        assertEquals("Student One", stats.getName());
        assertEquals("10-A", stats.getClassName());
    }

    @Test
    void getAllStudents_ExcludesLibraryStudents() {
        StudentEntity s1 = new StudentEntity();
        s1.setId(1);
        s1.setName("Academic Student");
        s1.setClassName("Class IX");
        s1.setUsername("acad1");
        s1.setRollNo("9-1");

        StudentEntity s2 = new StudentEntity();
        s2.setId(2);
        s2.setName("Library Member");
        s2.setClassName("Library");
        s2.setUsername("lib1");
        s2.setRollNo("LIB-01");

        when(studentRepository.findAll()).thenReturn(java.util.List.of(s1, s2));

        var results = studentService.getAllStudents();
        assertEquals(1, results.size());
        assertEquals("acad1", results.get(0).getUsername());
        assertEquals("Class IX", results.get(0).getClassName());
    }

    @Test
    void getLibraryStudents_ReturnsLibraryStudents() {
        StudentEntity libStudent = new StudentEntity();
        libStudent.setId(3);
        libStudent.setName("Lib User");
        libStudent.setClassName("Library");
        libStudent.setUsername("libuser");
        libStudent.setRollNo("LIB-03");

        when(studentRepository.findByClassName("Library")).thenReturn(java.util.List.of(libStudent));

        var results = studentService.getLibraryStudents();
        assertEquals(1, results.size());
        assertEquals("libuser", results.get(0).getUsername());
        assertEquals("LIB-03", results.get(0).getRollNo());
    }

    @Test
    void getAdminDashboardGraphs_ReturnsDailyTrendsAndClassDistribution() {
        when(attendanceRecordRepository.findByDateBetween(any(), any())).thenReturn(java.util.List.of());
        when(studentRepository.findByClassNameWithAttendance("Class VI")).thenReturn(java.util.List.of());
        when(studentRepository.findByClassNameWithAttendance("Class IX")).thenReturn(java.util.List.of());
        when(studentRepository.findByClassNameWithAttendance("Class XI")).thenReturn(java.util.List.of());

        var graphs = studentService.getAdminDashboardGraphs();

        assertNotNull(graphs);
        assertEquals(7, graphs.getDailyTrends().size());
        assertEquals(3, graphs.getClassDistribution().size());
        assertEquals("Class VI", graphs.getClassDistribution().get(0).getClassName());
        assertEquals("Class IX", graphs.getClassDistribution().get(1).getClassName());
        assertEquals("Class XI", graphs.getClassDistribution().get(2).getClassName());
    }
}
