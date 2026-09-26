package com.tift.attendance.service;

import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.attendance.dto.DailyAttendanceTrendDto;
import com.tift.attendance.dto.StudentAnalyticsDto;
import com.tift.attendance.dto.TeacherDashboardStatsDto;
import com.tift.attendance.entity.AttendanceRecordEntity;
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

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AttendanceServiceTest {

    @Mock
    private AttendanceRecordRepository attendanceRecordRepository;

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private AttendanceService attendanceService;

    private StudentEntity mockStudent;

    @BeforeEach
    void setUp() {
        mockStudent = new StudentEntity();
        mockStudent.setId(1);
        mockStudent.setName("John Doe");
        mockStudent.setClassName("Class IX");
    }

    @Test
    @DisplayName("saveBatchAttendance - successfully saves new records")
    void saveBatchAttendance_Success() {
        LocalDate date = LocalDate.now();
        Map<Integer, String> statusMap = Map.of(1, "PRESENT");

        when(studentRepository.findAllById(statusMap.keySet())).thenReturn(List.of(mockStudent));
        when(attendanceRecordRepository.findByStudentIdInAndDate(statusMap.keySet(), date)).thenReturn(List.of());

        attendanceService.saveBatchAttendance(date, statusMap);

        verify(attendanceRecordRepository, times(1)).saveAll(anyList());
    }

    @Test
    @DisplayName("saveBatchAttendance - updates existing records")
    void saveBatchAttendance_UpdateExisting() {
        LocalDate date = LocalDate.now();
        Map<Integer, String> statusMap = Map.of(1, "ABSENT");

        AttendanceRecordEntity existingRecord = new AttendanceRecordEntity(mockStudent, date, "PRESENT", null);

        when(studentRepository.findAllById(statusMap.keySet())).thenReturn(List.of(mockStudent));
        when(attendanceRecordRepository.findByStudentIdInAndDate(statusMap.keySet(), date)).thenReturn(List.of(existingRecord));

        attendanceService.saveBatchAttendance(date, statusMap);

        verify(attendanceRecordRepository, times(1)).saveAll(argThat(list -> {
            List<AttendanceRecordEntity> records = (List<AttendanceRecordEntity>) list;
            return records.size() == 1 && "ABSENT".equals(records.get(0).getStatus());
        }));
    }

    @Test
    @DisplayName("getTeacherDashboardStats - returns correct present/absent stats")
    void getTeacherDashboardStats_Success() {
        LocalDate today = LocalDate.now();
        AttendanceRecordEntity record1 = new AttendanceRecordEntity(mockStudent, today, "PRESENT", null);
        AttendanceRecordEntity record2 = new AttendanceRecordEntity(mockStudent, today, "ABSENT", null);

        when(attendanceRecordRepository.findByDate(today)).thenReturn(List.of(record1, record2));

        TeacherDashboardStatsDto stats = attendanceService.getTeacherDashboardStats();

        assertEquals(1, stats.getTotalPresent());
        assertEquals(1, stats.getTotalAbsent());
        assertEquals(50.0, stats.getOverallAttendancePercentage());
    }

    @Test
    @DisplayName("getTeacherAttendanceGraph - returns 7 day trend")
    void getTeacherAttendanceGraph_Success() {
        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(6);
        AttendanceRecordEntity record = new AttendanceRecordEntity(mockStudent, today, "PRESENT", null);

        when(attendanceRecordRepository.findByDateBetween(startDate, today)).thenReturn(List.of(record));

        List<DailyAttendanceTrendDto> graph = attendanceService.getTeacherAttendanceGraph();

        assertEquals(7, graph.size());
        DailyAttendanceTrendDto lastDay = graph.get(6);
        assertEquals(1, lastDay.getPresent());
        assertEquals(0, lastDay.getAbsent());
    }

    @Test
    @DisplayName("getStudentAnalytics - returns correct streak and percentage")
    void getStudentAnalytics_Success() {
        LocalDate today = LocalDate.now();
        AttendanceRecordEntity record1 = new AttendanceRecordEntity(mockStudent, today, "PRESENT", null);
        AttendanceRecordEntity record2 = new AttendanceRecordEntity(mockStudent, today.minusDays(1), "PRESENT", null);

        when(studentRepository.findById(1)).thenReturn(Optional.of(mockStudent));
        when(attendanceRecordRepository.findByStudentIdAndDateBetween(eq(1), any(LocalDate.class), eq(today)))
                .thenReturn(new java.util.ArrayList<>(List.of(record1, record2))); // mutable list for sorting

        StudentAnalyticsDto analytics = attendanceService.getStudentAnalytics(1);

        assertEquals(100.0, analytics.getAttendancePercentage());
        assertEquals(2, analytics.getCurrentStreak());
        assertEquals(2, analytics.getLongestStreak());
        assertEquals(2, analytics.getTotalAttended());
    }

    @Test
    @DisplayName("getStudentAnalytics - student not found throws EntityNotFoundException")
    void getStudentAnalytics_NotFound_ThrowsEntityNotFoundException() {
        when(studentRepository.findById(999)).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class, () -> attendanceService.getStudentAnalytics(999));
    }

    @Test
    @DisplayName("getCalendarDtoForStudent - returns monthly calendar breakdown")
    void getCalendarDtoForStudent_Success() {
        mockStudent.setUsername("student1");
        LocalDate today = LocalDate.now();
        LocalDate start = today.withDayOfMonth(1);

        AttendanceRecordEntity record = new AttendanceRecordEntity(mockStudent, today, "PRESENT", null);

        when(studentRepository.findByUsername("student1")).thenReturn(Optional.of(mockStudent));
        when(attendanceRecordRepository.findByStudentIdAndDateBetween(mockStudent.getId(), start, today))
                .thenReturn(List.of(record));

        List<Map<String, Object>> calendar = attendanceService.getCalendarDtoForStudent("student1", start, today);

        assertNotNull(calendar);
        assertFalse(calendar.isEmpty());
        assertEquals(today.getDayOfMonth(), calendar.size());
        assertEquals("present", calendar.get(calendar.size() - 1).get("status"));
    }

    @Test
    @DisplayName("getCalendarDtoForStudent - marks Friday and Sunday as holidays when unrecorded")
    void getCalendarDtoForStudent_MarksFridayAndSundayAsHolidays() {
        mockStudent.setUsername("student1");
        LocalDate start = LocalDate.of(2026, 9, 1); // Tuesday
        LocalDate end = LocalDate.of(2026, 9, 7);   // Monday

        when(studentRepository.findByUsername("student1")).thenReturn(Optional.of(mockStudent));
        when(attendanceRecordRepository.findByStudentIdAndDateBetween(mockStudent.getId(), start, end))
                .thenReturn(List.of());

        List<Map<String, Object>> calendar = attendanceService.getCalendarDtoForStudent("student1", start, end);

        assertNotNull(calendar);
        assertEquals(7, calendar.size());

        // Sept 4, 2026 is Friday -> index 3
        assertEquals("holiday", calendar.get(3).get("status"));
        // Sept 6, 2026 is Sunday -> index 5
        assertEquals("holiday", calendar.get(5).get("status"));
    }
}
