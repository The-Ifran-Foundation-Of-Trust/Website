package com.tift.attendance.service;

import com.tift.academic.entity.ClassCancellation;
import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.ClassCancellationRepository;
import com.tift.academic.repository.StudentRepository;
import com.tift.attendance.dto.CalendarWeek;
import com.tift.attendance.dto.CsvExportPayload;
import com.tift.attendance.entity.AttendanceRecordEntity;
import com.tift.attendance.repository.AttendanceRecordRepository;
import com.tift.auth.entity.User;
import com.tift.auth.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("AttendanceCsvExportService Unit Tests")
class AttendanceCsvExportServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private AttendanceRecordRepository attendanceRecordRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ClassCancellationRepository classCancellationRepository;

    @Mock
    private CalendarWeekService calendarWeekService;

    @InjectMocks
    private AttendanceCsvExportService csvExportService;

    private StudentEntity student1;
    private StudentEntity student2;

    @BeforeEach
    void setUp() {
        student1 = new StudentEntity();
        student1.setId(101);
        student1.setName("Aftab");
        student1.setUsername("aftab_user");
        student1.setRollNo("6-01");
        student1.setClassName("Class VI");

        student2 = new StudentEntity();
        student2.setId(102);
        student2.setName("Rahul Sharma");
        student2.setUsername("rahul_user");
        student2.setRollNo("6-02");
        student2.setClassName("Class VI");
    }

    @Test
    @DisplayName("Class Monthly CSV - Generates full horizontal grid matrix with 30 columns for September")
    void testExportClassCsv_Monthly_Success() {
        when(studentRepository.findByClassNameOrderByRollNoAsc("Class VI")).thenReturn(List.of(student1, student2));
        when(classCancellationRepository.findByClassNameAndCancellationDateBetween(eq("Class VI"), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of(new ClassCancellation("Class VI", LocalDate.of(2026, 9, 15), "Maintenance", "admin")));

        AttendanceRecordEntity r1 = new AttendanceRecordEntity(student1, LocalDate.of(2026, 9, 1), "PRESENT", null);
        AttendanceRecordEntity r2 = new AttendanceRecordEntity(student2, LocalDate.of(2026, 9, 1), "ABSENT", null);
        when(attendanceRecordRepository.findByStudentIdInAndDateBetween(anyList(), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of(r1, r2));

        CsvExportPayload payload = csvExportService.exportClassCsv("Class VI", "month", 2026, 9, "admin_user", true);

        assertNotNull(payload);
        assertEquals("attendance_Class_VI_month_September.csv", payload.getFilename());

        String csv = new String(payload.getContent(), StandardCharsets.UTF_8);
        assertTrue(csv.startsWith("Roll No,Student Name,Class,01-09-2026,02-09-2026,"));
        assertTrue(csv.contains("30-09-2026"));

        // Verify escaped roll numbers
        assertTrue(csv.contains("=\"6-01\",\"Aftab\",\"Class VI\""));
        assertTrue(csv.contains("=\"6-02\",\"Rahul Sharma\",\"Class VI\""));

        // Verify cell statuses on Sept 1
        assertTrue(csv.contains("Present"));
        assertTrue(csv.contains("Absent"));

        // Verify cancellation on Sept 15 was mapped to Holiday
        assertTrue(csv.contains("Holiday"));
    }

    @Test
    @DisplayName("Class Weekly CSV - Generates clamped horizontal grid matrix with dd-MM-yyyy (E) headers and clean filename")
    void testExportClassCsv_Weekly_Success() {
        CalendarWeek week4 = new CalendarWeek(
                4,
                LocalDate.of(2026, 9, 21),
                LocalDate.of(2026, 9, 27),
                List.of(
                        LocalDate.of(2026, 9, 21),
                        LocalDate.of(2026, 9, 22),
                        LocalDate.of(2026, 9, 23),
                        LocalDate.of(2026, 9, 24),
                        LocalDate.of(2026, 9, 25),
                        LocalDate.of(2026, 9, 26),
                        LocalDate.of(2026, 9, 27)
                )
        );

        when(calendarWeekService.getCalendarWeeksForMonth(2026, 9)).thenReturn(List.of(week4));
        when(calendarWeekService.findActiveWeek(anyList(), any(LocalDate.class))).thenReturn(week4);
        when(studentRepository.findByClassNameOrderByRollNoAsc("Class VI")).thenReturn(List.of(student1));
        when(classCancellationRepository.findByClassNameAndCancellationDateBetween(eq("Class VI"), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of());
        when(attendanceRecordRepository.findByStudentIdInAndDateBetween(anyList(), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of(new AttendanceRecordEntity(student1, LocalDate.of(2026, 9, 25), "PRESENT", null)));

        CsvExportPayload payload = csvExportService.exportClassCsv("Class VI", "week", 2026, 9, "admin_user", true);

        assertNotNull(payload);
        // Filename must NOT contain redundant _weekly_
        assertEquals("attendance_Class_VI_Week4_September.csv", payload.getFilename());

        String csv = new String(payload.getContent(), StandardCharsets.UTF_8);
        assertTrue(csv.contains("21-09-2026 (Mon)"));
        assertTrue(csv.contains("25-09-2026 (Fri)"));
        assertTrue(csv.contains("27-09-2026 (Sun)"));
    }

    @Test
    @DisplayName("Class CSV - Empty student roster returns header row without querying attendance repository")
    void testExportClassCsv_EmptyRoster_ReturnsHeaderOnly() {
        when(studentRepository.findByClassNameOrderByRollNoAsc("Class XI")).thenReturn(List.of());

        CsvExportPayload payload = csvExportService.exportClassCsv("Class XI", "month", 2026, 9, "admin_user", true);

        assertNotNull(payload);
        String csv = new String(payload.getContent(), StandardCharsets.UTF_8);
        assertTrue(csv.startsWith("Roll No,Student Name,Class,01-09-2026"));
        // Only one line (header)
        assertEquals(1, csv.lines().count());
        // Verify repository bulk query was NOT invoked with empty list
        verify(attendanceRecordRepository, never()).findByStudentIdInAndDateBetween(anyList(), any(), any());
    }

    @Test
    @DisplayName("Teacher Authorization - Unauthorized teacher throws AccessDeniedException")
    void testExportClassCsv_UnauthorizedTeacher_ThrowsAccessDeniedException() {
        User teacher = new User();
        teacher.setUsername("teacher_ix");
        teacher.setRole("TEACHER");
        teacher.setAssignedClasses("Class IX, Class XI"); // not assigned to Class VI

        when(userRepository.findByUsername("teacher_ix")).thenReturn(Optional.of(teacher));

        assertThrows(AccessDeniedException.class, () ->
                csvExportService.exportClassCsv("Class VI", "month", 2026, 9, "teacher_ix", false)
        );
    }

    @Test
    @DisplayName("Teacher Authorization - Admin role bypasses teacher assigned classes check")
    void testExportClassCsv_Admin_BypassesTeacherAssignment() {
        when(studentRepository.findByClassNameOrderByRollNoAsc("Class VI")).thenReturn(List.of(student1));
        when(classCancellationRepository.findByClassNameAndCancellationDateBetween(anyString(), any(), any()))
                .thenReturn(List.of());
        when(attendanceRecordRepository.findByStudentIdInAndDateBetween(anyList(), any(), any()))
                .thenReturn(List.of());

        // isAdmin = true should not query userRepository
        CsvExportPayload payload = csvExportService.exportClassCsv("Class VI", "month", 2026, 9, "any_admin", true);
        assertNotNull(payload);
        verify(userRepository, never()).findByUsername(anyString());
    }

    @Test
    @DisplayName("Student Monthly CSV - Generates vertical breakdown with dd-MM-yyyy date and English day name")
    void testExportStudentCsv_Monthly_Success() {
        when(studentRepository.findByUsername("aftab_user")).thenReturn(Optional.of(student1));
        when(classCancellationRepository.findByClassNameAndCancellationDateBetween(eq("Class VI"), any(), any()))
                .thenReturn(List.of());
        when(attendanceRecordRepository.findByStudentIdAndDateBetween(eq(101), any(), any()))
                .thenReturn(List.of(new AttendanceRecordEntity(student1, LocalDate.of(2026, 9, 25), "PRESENT", null)));

        CsvExportPayload payload = csvExportService.exportStudentCsv("aftab_user", "month", 2026, 9);

        assertNotNull(payload);
        assertEquals("attendance_Aftab_month_September.csv", payload.getFilename());

        String csv = new String(payload.getContent(), StandardCharsets.UTF_8);
        assertTrue(csv.startsWith("Roll No,Student Name,Date,Day,Status"));
        // Roll number escaped
        assertTrue(csv.contains("=\"6-01\",\"Aftab\",\"25-09-2026\",\"Friday\",\"Present\""));
    }

    @Test
    @DisplayName("Student Weekly CSV - Generates vertical breakdown for active week without redundant _weekly_ in filename")
    void testExportStudentCsv_Weekly_Success() {
        CalendarWeek week4 = new CalendarWeek(
                4,
                LocalDate.of(2026, 9, 21),
                LocalDate.of(2026, 9, 27),
                List.of(
                        LocalDate.of(2026, 9, 21),
                        LocalDate.of(2026, 9, 22),
                        LocalDate.of(2026, 9, 23),
                        LocalDate.of(2026, 9, 24),
                        LocalDate.of(2026, 9, 25),
                        LocalDate.of(2026, 9, 26),
                        LocalDate.of(2026, 9, 27)
                )
        );

        when(studentRepository.findByUsername("aftab_user")).thenReturn(Optional.of(student1));
        when(calendarWeekService.getCalendarWeeksForMonth(2026, 9)).thenReturn(List.of(week4));
        when(calendarWeekService.findActiveWeek(anyList(), any(LocalDate.class))).thenReturn(week4);
        when(classCancellationRepository.findByClassNameAndCancellationDateBetween(eq("Class VI"), any(), any()))
                .thenReturn(List.of());
        when(attendanceRecordRepository.findByStudentIdAndDateBetween(eq(101), any(), any()))
                .thenReturn(List.of());

        CsvExportPayload payload = csvExportService.exportStudentCsv("aftab_user", "week", 2026, 9);

        assertNotNull(payload);
        assertEquals("attendance_Aftab_Week4_September.csv", payload.getFilename());

        String csv = new String(payload.getContent(), StandardCharsets.UTF_8);
        assertTrue(csv.startsWith("Roll No,Student Name,Date,Day,Status"));
        // 1 header + 7 days = 8 lines
        assertEquals(8, csv.lines().count());
    }
}
