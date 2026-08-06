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
        when(userRepository.countByRole("TEACHER")).thenReturn(5L);
        when(studentRepository.count()).thenReturn(100L);
        when(userRepository.countByRole("LIBRARY_STAFF")).thenReturn(2L);
        when(userRepository.countByRole("LIBRARY_STUDENT")).thenReturn(10L);
        when(attendanceRecordRepository.findByDate(any())).thenReturn(java.util.List.of());

        var stats = studentService.getAdminDashboardStats();

        assertNotNull(stats);
        assertEquals(5L, stats.getTotalTeachers());
        assertEquals(100L, stats.getTotalStudents());
        assertEquals(12L, stats.getLibraryStudents());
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
}
