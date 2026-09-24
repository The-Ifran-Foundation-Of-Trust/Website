package com.tift.academic.service;

import com.tift.academic.dto.StudentDto;
import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.attendance.repository.AttendanceRecordRepository;
import com.tift.auth.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private AttendanceRecordRepository attendanceRecordRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private com.tift.library.repository.LibraryVisitRepository libraryVisitRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private StudentService studentService;

    private StudentEntity sampleStudent;

    @BeforeEach
    void setUp() {
        sampleStudent = new StudentEntity();
        sampleStudent.setId(1);
        sampleStudent.setName("Aarav Sharma");
        sampleStudent.setUsername("aarav_vi");
        sampleStudent.setEmail("aarav@tift.edu");
        sampleStudent.setClassName("Class VI");
        sampleStudent.setRollNo("01");
    }

    @Test
    @DisplayName("getAllStudents - Returns list of StudentDto")
    void getAllStudents_ReturnsList() {
        when(studentRepository.findAll()).thenReturn(List.of(sampleStudent));

        List<StudentDto> result = studentService.getAllStudents();

        assertEquals(1, result.size());
        assertEquals("Aarav Sharma", result.get(0).getName());
        assertEquals("Class VI", result.get(0).getClassName());
    }

    @Test
    @DisplayName("getStudentsByClass - Returns students for specific class")
    void getStudentsByClass_ReturnsFilteredList() {
        when(studentRepository.findByClassName("Class VI")).thenReturn(List.of(sampleStudent));

        List<StudentDto> result = studentService.getStudentsByClass("Class VI");

        assertEquals(1, result.size());
        assertEquals("aarav_vi", result.get(0).getUsername());
    }

    @Test
    @DisplayName("getLibraryStudents - Returns list of LIBRARY_STUDENT users")
    void getLibraryStudents_ReturnsList() {
        com.tift.auth.entity.User libUser = new com.tift.auth.entity.User("lib_student1", "pass", "LIBRARY_STUDENT", "lib@tift.edu");
        libUser.setId(10);
        when(userRepository.findByRole("LIBRARY_STUDENT")).thenReturn(List.of(libUser));

        List<StudentDto> result = studentService.getLibraryStudents();

        assertEquals(1, result.size());
        assertEquals("lib_student1", result.get(0).getUsername());
        assertEquals("Library Member", result.get(0).getClassName());
    }

    @Test
    @DisplayName("getAuthenticatedProfile - Returns profile when username exists")
    void getAuthenticatedProfile_Success() {
        when(studentRepository.findByUsername("aarav_vi")).thenReturn(Optional.of(sampleStudent));

        StudentDto result = studentService.getAuthenticatedProfile("aarav_vi");

        assertNotNull(result);
        assertEquals("aarav@tift.edu", result.getEmail());
    }

    @Test
    @DisplayName("getAuthenticatedProfile - Throws EntityNotFoundException when user missing")
    void getAuthenticatedProfile_NotFound_ThrowsException() {
        when(studentRepository.findByUsername("unknown")).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class, () -> studentService.getAuthenticatedProfile("unknown"));
    }

    @Test
    @DisplayName("createStudent - Successfully persists new student DTO")
    void createStudent_Success() {
        StudentDto inputDto = new StudentDto(null, "02", "Diya Patel", "diya_ix", "diya@tift.edu", "Class IX");
        when(studentRepository.findByUsername("diya_ix")).thenReturn(Optional.empty());

        StudentEntity savedEntity = new StudentEntity();
        savedEntity.setId(2);
        savedEntity.setRollNo("02");
        savedEntity.setName("Diya Patel");
        savedEntity.setUsername("diya_ix");
        savedEntity.setEmail("diya@tift.edu");
        savedEntity.setClassName("Class IX");

        when(studentRepository.save(any(StudentEntity.class))).thenReturn(savedEntity);

        StudentDto created = studentService.createStudent(inputDto);

        assertNotNull(created.getId());
        assertEquals("Diya Patel", created.getName());
        verify(studentRepository, times(1)).save(any(StudentEntity.class));
    }

    @Test
    @DisplayName("createStudent - Throws IllegalArgumentException on duplicate username")
    void createStudent_DuplicateUsername_ThrowsException() {
        StudentDto inputDto = new StudentDto(null, "01", "Duplicate User", "aarav_vi", "aarav@tift.edu", "Class VI");
        when(studentRepository.findByUsername("aarav_vi")).thenReturn(Optional.of(sampleStudent));

        assertThrows(IllegalArgumentException.class, () -> studentService.createStudent(inputDto));
        verify(studentRepository, never()).save(any());
    }

    @Test
    @DisplayName("getDashboardStats - returns stats")
    void getDashboardStats_Success() {
        when(studentRepository.findByUsername("aarav_vi")).thenReturn(Optional.of(sampleStudent));
        when(attendanceRecordRepository.findByStudentIdAndDateBetween(anyInt(), any(), any())).thenReturn(List.of());

        com.tift.academic.dto.StudentDashboardStatsDto stats = studentService.getDashboardStats("aarav_vi");

        assertNotNull(stats);
        assertEquals("Aarav Sharma", stats.getName());
    }

    @Test
    @DisplayName("getStudentProfile - returns profile")
    void getStudentProfile_Success() {
        when(studentRepository.findByUsername("aarav_vi")).thenReturn(Optional.of(sampleStudent));
        when(attendanceRecordRepository.findByStudentIdAndDateBetween(anyInt(), any(), any())).thenReturn(List.of());

        com.tift.academic.dto.StudentProfileDto profile = studentService.getStudentProfile("aarav_vi");

        assertNotNull(profile);
        assertEquals("aarav@tift.edu", profile.getEmail());
    }

    @Test
    @DisplayName("changePassword - success")
    void changePassword_Success() {
        com.tift.auth.entity.User user = new com.tift.auth.entity.User();
        user.setUsername("aarav_vi");
        user.setPassword("encodedOldPassword");

        when(userRepository.findByUsername("aarav_vi")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("oldPass", "encodedOldPassword")).thenReturn(true);
        when(passwordEncoder.encode("newPass")).thenReturn("encodedNewPassword");

        studentService.changePassword("aarav_vi", "oldPass", "newPass", "new@email.com");

        verify(userRepository).save(user);
        assertEquals("encodedNewPassword", user.getPassword());
    }

    @Test
    @DisplayName("changePassword - failure")
    void changePassword_Failure_InvalidPassword() {
        com.tift.auth.entity.User user = new com.tift.auth.entity.User();
        user.setUsername("aarav_vi");
        user.setPassword("encodedOldPassword");

        when(userRepository.findByUsername("aarav_vi")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrongPass", "encodedOldPassword")).thenReturn(false);

        assertThrows(IllegalArgumentException.class, () -> studentService.changePassword("aarav_vi", "wrongPass", "newPass", "new@email.com"));
    }

    @Test
    @DisplayName("updateStudent - success")
    void updateStudent_Success() {
        StudentDto inputDto = new StudentDto(1, "03", "Updated Name", "aarav_vi", "updated@tift.edu", "Class VII");
        when(studentRepository.findById(1)).thenReturn(Optional.of(sampleStudent));
        when(studentRepository.save(any(StudentEntity.class))).thenReturn(sampleStudent);
        when(userRepository.findByUsername("aarav_vi")).thenReturn(Optional.empty());

        StudentDto result = studentService.updateStudent(1, inputDto);

        assertNotNull(result);
        assertEquals("Updated Name", sampleStudent.getName());
    }

    @Test
    @DisplayName("deleteStudent - success")
    void deleteStudent_Success() {
        when(studentRepository.findById(1)).thenReturn(Optional.of(sampleStudent));
        when(userRepository.findByUsername("aarav_vi")).thenReturn(Optional.empty());

        studentService.deleteStudent(1);

        verify(attendanceRecordRepository).deleteByStudentId(1);
        verify(studentRepository).delete(sampleStudent);
    }

    @Test
    @DisplayName("getAdminDashboardStats - returns stats")
    void getAdminDashboardStats_Success() {
        when(userRepository.countByRoleAndActiveTrue("TEACHER")).thenReturn(10L);
        when(studentRepository.countByClassNameIn(List.of("Class VI", "Class IX", "Class XI"))).thenReturn(100L);
        when(userRepository.countByRole("LIBRARY_STAFF")).thenReturn(1L);
        when(userRepository.countByRole("LIBRARY_STUDENT")).thenReturn(5L);
        when(attendanceRecordRepository.findByDate(any())).thenReturn(List.of());

        com.tift.academic.dto.AdminDashboardStatsDto stats = studentService.getAdminDashboardStats();

        assertNotNull(stats);
        assertEquals(10L, stats.getTotalTeachers());
        assertEquals(100L, stats.getTotalStudents());
        assertEquals(6L, stats.getLibraryStudents());
        assertEquals(0.0, stats.getAttendanceTodayPercentage());
    }
}
