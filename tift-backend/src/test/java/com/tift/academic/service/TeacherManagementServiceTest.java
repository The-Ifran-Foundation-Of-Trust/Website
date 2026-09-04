package com.tift.academic.service;

import com.tift.academic.dto.TeacherAnalyticsDto;
import com.tift.academic.dto.TeacherDto;
import com.tift.academic.entity.ClassCancellation;
import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.ClassCancellationRepository;
import com.tift.academic.repository.StudentRepository;
import com.tift.attendance.entity.AttendanceRecordEntity;
import com.tift.auth.entity.User;
import com.tift.auth.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class TeacherManagementServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private ClassCancellationRepository classCancellationRepository;

    @InjectMocks
    private TeacherManagementService teacherManagementService;

    private User teacherUser;

    @BeforeEach
    void setUp() {
        teacherUser = new User("teacher1", "hashed_pwd", "TEACHER", "teacher1@tift.edu");
        teacherUser.setId(10);
        teacherUser.setRollNo("T-10");
        teacherUser.setAssignedClasses("Class VI,Class IX");
    }

    @Test
    void getAllTeachers_ReturnsActiveTeachersWithClasses() {
        when(userRepository.findByRole("TEACHER")).thenReturn(List.of(teacherUser));

        List<TeacherDto> result = teacherManagementService.getAllTeachers();

        assertEquals(1, result.size());
        assertEquals("teacher1", result.get(0).getUsername());
        assertEquals("T-10", result.get(0).getRollNo());
        assertEquals(List.of("Class VI", "Class IX"), result.get(0).getAssignedClasses());
    }

    @Test
    void updateTeacher_UpdatesEmailAndAssignedClasses() {
        when(userRepository.findById(10)).thenReturn(Optional.of(teacherUser));
        when(userRepository.save(any(User.class))).thenReturn(teacherUser);

        TeacherDto updateDto = new TeacherDto();
        updateDto.setEmail("new_teacher@tift.edu");
        updateDto.setAssignedClasses(List.of("Class IX", "Class XI"));

        TeacherDto result = teacherManagementService.updateTeacher(10, updateDto);

        assertNotNull(result);
        assertEquals("new_teacher@tift.edu", teacherUser.getEmail());
        assertEquals("Class IX,Class XI", teacherUser.getAssignedClasses());
        verify(userRepository).save(teacherUser);
    }

    @Test
    void getTeacherAnalytics_ComputesRealMetrics() {
        when(userRepository.findById(10)).thenReturn(Optional.of(teacherUser));

        StudentEntity s1 = new StudentEntity();
        s1.setId(101);
        s1.setName("Student VI");
        s1.setClassName("Class VI");

        AttendanceRecordEntity r1 = new AttendanceRecordEntity();
        r1.setId(1);
        r1.setStatus("PRESENT");
        r1.setDate(LocalDate.of(2026, 9, 1));
        r1.setStudent(s1);
        s1.setAttendanceRecords(java.util.Set.of(r1));

        StudentEntity s2 = new StudentEntity();
        s2.setId(102);
        s2.setName("Student IX");
        s2.setClassName("Class IX");

        AttendanceRecordEntity r2 = new AttendanceRecordEntity();
        r2.setId(2);
        r2.setStatus("ABSENT");
        r2.setDate(LocalDate.of(2026, 9, 1));
        r2.setStudent(s2);
        s2.setAttendanceRecords(java.util.Set.of(r2));

        when(studentRepository.findByClassNameWithAttendance("Class VI")).thenReturn(List.of(s1));
        when(studentRepository.findByClassNameWithAttendance("Class IX")).thenReturn(List.of(s2));

        ClassCancellation cancellation = new ClassCancellation("Class VI", LocalDate.of(2026, 9, 4), "Friday Off", "teacher1");
        when(classCancellationRepository.findAll()).thenReturn(List.of(cancellation));

        TeacherAnalyticsDto analytics = teacherManagementService.getTeacherAnalytics(10);

        assertNotNull(analytics);
        assertEquals("T-10", analytics.getRollNo());
        assertEquals(1, analytics.getTotalClasses());
        assertEquals(50.0, analytics.getAttendanceRate()); // 1 PRESENT out of 2 = 50%
        assertEquals(1, analytics.getClassCancellations());
        assertEquals(2, analytics.getClassBreakdown().size());
    }

    @Test
    void deleteTeacher_DeactivatesUser() {
        when(userRepository.findById(10)).thenReturn(Optional.of(teacherUser));
        when(userRepository.save(any(User.class))).thenReturn(teacherUser);

        teacherManagementService.deleteTeacher(10);

        assertFalse(teacherUser.isActive());
        verify(userRepository).save(teacherUser);
    }
}
