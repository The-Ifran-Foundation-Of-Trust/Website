package com.tift.library.service;

import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.library.dto.LibraryLeaderboardDto;
import com.tift.library.dto.LibraryStatsDto;
import com.tift.library.entity.LibraryVisit;
import com.tift.library.repository.LibraryVisitRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class LibraryServiceTest {

    @Mock
    private LibraryVisitRepository libraryVisitRepository;

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private LibraryVisitInserter libraryVisitInserter;

    @Mock
    private com.tift.library.repository.LibraryOperatingScheduleRepository scheduleRepository;

    @InjectMocks
    private LibraryService libraryService;

    private StudentEntity mockStudent;

    @BeforeEach
    void setUp() {
        mockStudent = new StudentEntity();
        mockStudent.setId(1);
        mockStudent.setUsername("testuser");
        mockStudent.setName("Test Student");
        mockStudent.setClassName("Library");
        mockStudent.setRollNo("LIB-01");
    }

    @Test
    @DisplayName("checkTodayAttendance - returns true if marked")
    void checkTodayAttendance_Marked() {
        when(studentRepository.findByUsername("testuser")).thenReturn(Optional.of(mockStudent));
        when(libraryVisitRepository.findByStudentIdAndVisitDate(1, LocalDate.now())).thenReturn(Optional.of(new LibraryVisit()));

        Map<String, Object> result = libraryService.checkTodayAttendance("testuser");

        assertTrue((Boolean) result.get("marked"));
    }

    @Test
    @DisplayName("checkTodayAttendance - returns false if unmarked")
    void checkTodayAttendance_Unmarked() {
        when(studentRepository.findByUsername("testuser")).thenReturn(Optional.of(mockStudent));
        when(libraryVisitRepository.findByStudentIdAndVisitDate(1, LocalDate.now())).thenReturn(Optional.empty());

        Map<String, Object> result = libraryService.checkTodayAttendance("testuser");

        assertFalse((Boolean) result.get("marked"));
    }

    @Test
    @DisplayName("markAttendance - successfully saves new visit")
    void markAttendance_Success() {
        when(studentRepository.findByUsername("testuser")).thenReturn(Optional.of(mockStudent));
        when(libraryVisitRepository.findByStudentIdAndVisitDate(1, LocalDate.now())).thenReturn(Optional.empty());

        Map<String, Object> result = libraryService.markAttendance("testuser");

        assertTrue((Boolean) result.get("success"));
        verify(libraryVisitInserter, times(1)).insert(any(LibraryVisit.class));
    }

    @Test
    @DisplayName("markAttendance - returns success gracefully if already marked")
    void markAttendance_AlreadyMarked_ReturnsSuccessGracefully() {
        when(studentRepository.findByUsername("testuser")).thenReturn(Optional.of(mockStudent));
        when(libraryVisitRepository.findByStudentIdAndVisitDate(1, LocalDate.now())).thenReturn(Optional.of(new LibraryVisit()));

        Map<String, Object> result = libraryService.markAttendance("testuser");

        assertTrue((Boolean) result.get("success"));
        verify(libraryVisitRepository, never()).save(any(LibraryVisit.class));
    }

    @Test
    @DisplayName("getStats - returns correct streak and rank")
    void getStats_Success() {
        LocalDate today = LocalDate.now();
        LibraryVisit visit1 = new LibraryVisit();
        visit1.setStudent(mockStudent);
        visit1.setVisitDate(today);

        LibraryVisit visit2 = new LibraryVisit();
        visit2.setStudent(mockStudent);
        visit2.setVisitDate(today.minusDays(1));

        List<LibraryVisit> monthVisits = List.of(visit1, visit2).stream()
                .filter(v -> !v.getVisitDate().isBefore(today.withDayOfMonth(1)))
                .toList();

        when(studentRepository.findByUsername("testuser")).thenReturn(Optional.of(mockStudent));
        when(libraryVisitRepository.findByStudentIdOrderByVisitDateDesc(1)).thenReturn(List.of(visit1, visit2));
        when(libraryVisitRepository.findByVisitDateBetween(any(LocalDate.class), any(LocalDate.class))).thenReturn(monthVisits);

        LibraryStatsDto stats = libraryService.getStats("testuser");

        assertEquals(2, stats.getStreak());
        assertEquals(1, stats.getRank()); // Only this student has visits
        assertEquals(7, stats.getWeeklyStats().size());
    }

    @Test
    @DisplayName("getLeaderboard - returns sorted leaderboard")
    void getLeaderboard_Success() {
        LibraryVisit visit = new LibraryVisit();
        visit.setStudent(mockStudent);
        visit.setVisitDate(LocalDate.now());
        visit.setHoursStudied(2.0);
        visit.setAttended(true);

        Object[] studentRow = new Object[]{1, "Test Student", "student1", "Library", "LIB-01"};
        Object[] statRow = new Object[]{1, 2.0, 1L};
        List<Object[]> rows = List.<Object[]>of(studentRow);
        when(studentRepository.findAllForLeaderboard()).thenReturn(rows);
        when(libraryVisitRepository.findLeaderboardStatsByDateBetween(any(LocalDate.class), any(LocalDate.class))).thenReturn(List.<Object[]>of(statRow));
        when(libraryVisitRepository.findByVisitDateBetween(any(LocalDate.class), any(LocalDate.class))).thenReturn(List.of(visit));

        List<LibraryLeaderboardDto> leaderboard = libraryService.getLeaderboard();

        assertEquals(1, leaderboard.size());
        assertEquals(1, leaderboard.get(0).getRank());
        assertEquals(2.0, leaderboard.get(0).getHours());
        assertEquals("Test Student", leaderboard.get(0).getName());
        assertEquals("LIB-01", leaderboard.get(0).getRollNo());
    }

    @Test
    @DisplayName("getLeaderboard - sorts by streak descending primary and hours descending secondary")
    void getLeaderboard_SortingOrder() {
        StudentEntity studentA = new StudentEntity();
        studentA.setId(1);
        studentA.setName("Student A");
        studentA.setUsername("studentA");

        StudentEntity studentB = new StudentEntity();
        studentB.setId(2);
        studentB.setName("Student B");
        studentB.setUsername("studentB");

        Object[] rowA = new Object[]{1, "Student A", "studentA", "Library", "LIB-01"};
        Object[] rowB = new Object[]{2, "Student B", "studentB", "Library", "LIB-02"};
        when(studentRepository.findAllForLeaderboard()).thenReturn(List.<Object[]>of(rowA, rowB));

        // Student A has 10 hours, Student B has 30 hours
        Object[] statA = new Object[]{1, 10.0, 5L};
        Object[] statB = new Object[]{2, 30.0, 2L};
        when(libraryVisitRepository.findLeaderboardStatsByDateBetween(any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of(statA, statB));

        // Create visits giving Student A a 5-day streak, Student B a 1-day streak
        LocalDate today = LocalDate.now();
        List<LibraryVisit> visits = new ArrayList<>();
        for (int i = 0; i < 5; i++) {
            LibraryVisit v = new LibraryVisit();
            v.setStudent(studentA);
            v.setVisitDate(today.minusDays(i));
            v.setHoursStudied(2.0);
            v.setAttended(true);
            visits.add(v);
        }
        LibraryVisit vb = new LibraryVisit();
        vb.setStudent(studentB);
        vb.setVisitDate(today);
        vb.setHoursStudied(30.0);
        vb.setAttended(true);
        visits.add(vb);

        when(libraryVisitRepository.findByVisitDateBetween(any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(visits);

        List<LibraryLeaderboardDto> leaderboard = libraryService.getLeaderboard();

        // Student A has higher streak (5 > 1), so Student A must rank #1 despite lower hours
        assertEquals(2, leaderboard.size());
        assertEquals("Student A", leaderboard.get(0).getName());
        assertEquals(1, leaderboard.get(0).getRank());
        assertEquals("Student B", leaderboard.get(1).getName());
        assertEquals(2, leaderboard.get(1).getRank());
    }

    @Test
    @DisplayName("getMemberAnalytics - computes streaks, metrics, and recent visit breakdown")
    void getMemberAnalytics_Success() {
        when(studentRepository.findById(1)).thenReturn(Optional.of(mockStudent));

        LocalDate today = LocalDate.now();
        LibraryVisit v1 = new LibraryVisit();
        v1.setId(101);
        v1.setStudent(mockStudent);
        v1.setVisitDate(today);
        v1.setHoursStudied(1.5);
        v1.setDurationMinutes(90);
        v1.setAttended(true);
        v1.setCreatedAt(today.atTime(9, 0));
        v1.setCheckOutTime(today.atTime(10, 30));

        when(libraryVisitRepository.findByStudentIdOrderByVisitDateDesc(1)).thenReturn(List.of(v1));
        when(studentRepository.findAllForLeaderboard()).thenReturn(List.<Object[]>of(new Object[]{1, "Test Student", "testuser", "Library", "LIB-01"}));
        when(libraryVisitRepository.findLeaderboardStatsByDateBetween(any(LocalDate.class), any(LocalDate.class))).thenReturn(List.of());
        when(libraryVisitRepository.findByVisitDateBetween(any(LocalDate.class), any(LocalDate.class))).thenReturn(List.of(v1));

        com.tift.library.dto.LibraryMemberAnalyticsDto dto = libraryService.getMemberAnalytics(1);

        assertNotNull(dto);
        assertEquals(1, dto.getStudentId());
        assertEquals("Test Student", dto.getName());
        assertEquals(1, dto.getCurrentStreak());
        assertEquals(1, dto.getTotalDaysAttended());
        assertEquals(1.5, dto.getTotalHoursStudied());
        assertEquals(1, dto.getRecentVisits().size());
        assertTrue(dto.getRecentVisits().get(0).isAttended());
    }

    @Test
    @DisplayName("enterSession and exitSession - lifecycle with 30 min continuous threshold")
    void sessionLifecycle_Success() {
        when(studentRepository.findByUsername("testuser")).thenReturn(Optional.of(mockStudent));
        when(scheduleRepository.findFirstByOrderByIdAsc()).thenReturn(Optional.of(new com.tift.library.entity.LibraryOperatingSchedule("00:00", "23:59")));
        when(libraryVisitRepository.findFirstByStudentIdAndCheckOutTimeIsNullOrderByCreatedAtDesc(1))
                .thenReturn(Optional.empty());
        when(libraryVisitRepository.save(any(LibraryVisit.class))).thenAnswer(inv -> inv.getArgument(0));

        Map<String, Object> enterResult = libraryService.enterSession("testuser");
        assertTrue((Boolean) enterResult.get("active"));

        // Setup active visit for exit (simulate 45 minutes of continuous study)
        LibraryVisit activeVisit = new LibraryVisit();
        activeVisit.setStudent(mockStudent);
        activeVisit.setVisitDate(LocalDate.now(LibraryService.IST_ZONE));
        activeVisit.setCreatedAt(java.time.LocalDateTime.now(LibraryService.IST_ZONE).minusMinutes(45));
        when(libraryVisitRepository.findFirstByStudentIdAndCheckOutTimeIsNullOrderByCreatedAtDesc(1))
                .thenReturn(Optional.of(activeVisit));

        Map<String, Object> exitResult = libraryService.exitSession("testuser");
        assertFalse((Boolean) exitResult.get("active"));
        assertTrue((Boolean) exitResult.get("attended"));
        assertTrue((Integer) exitResult.get("durationMinutes") >= 45);
    }

    @Test
    @DisplayName("isWithinOperatingHours - correctly evaluates daytime, overnight, and 24-hour schedules")
    void isWithinOperatingHours_Evaluation() {
        java.time.LocalTime openDay = java.time.LocalTime.of(8, 0);
        java.time.LocalTime closeDay = java.time.LocalTime.of(20, 0);

        assertTrue(LibraryService.isWithinOperatingHours(java.time.LocalTime.of(12, 0), openDay, closeDay));
        assertTrue(LibraryService.isWithinOperatingHours(java.time.LocalTime.of(8, 0), openDay, closeDay));
        assertTrue(LibraryService.isWithinOperatingHours(java.time.LocalTime.of(20, 0), openDay, closeDay));
        assertFalse(LibraryService.isWithinOperatingHours(java.time.LocalTime.of(7, 59), openDay, closeDay));
        assertFalse(LibraryService.isWithinOperatingHours(java.time.LocalTime.of(20, 1), openDay, closeDay));

        // Overnight schedule: 22:00 to 08:00
        java.time.LocalTime openNight = java.time.LocalTime.of(22, 0);
        java.time.LocalTime closeNight = java.time.LocalTime.of(8, 0);

        assertTrue(LibraryService.isWithinOperatingHours(java.time.LocalTime.of(23, 11), openNight, closeNight));
        assertTrue(LibraryService.isWithinOperatingHours(java.time.LocalTime.of(22, 0), openNight, closeNight));
        assertTrue(LibraryService.isWithinOperatingHours(java.time.LocalTime.of(0, 0), openNight, closeNight));
        assertTrue(LibraryService.isWithinOperatingHours(java.time.LocalTime.of(4, 30), openNight, closeNight));
        assertTrue(LibraryService.isWithinOperatingHours(java.time.LocalTime.of(8, 0), openNight, closeNight));
        assertFalse(LibraryService.isWithinOperatingHours(java.time.LocalTime.of(8, 1), openNight, closeNight));
        assertFalse(LibraryService.isWithinOperatingHours(java.time.LocalTime.of(21, 59), openNight, closeNight));
        assertFalse(LibraryService.isWithinOperatingHours(java.time.LocalTime.of(15, 0), openNight, closeNight));

        // 24-hour operation (equal open and close)
        java.time.LocalTime allDay = java.time.LocalTime.of(0, 0);
        assertTrue(LibraryService.isWithinOperatingHours(java.time.LocalTime.of(15, 0), allDay, allDay));
    }

    @Test
    @DisplayName("enterSession - throws IllegalStateException when outside operating hours")
    void enterSession_OutsideHours_ThrowsIllegalStateException() {
        when(studentRepository.findByUsername("testuser")).thenReturn(Optional.of(mockStudent));
        when(libraryVisitRepository.findFirstByStudentIdAndCheckOutTimeIsNullOrderByCreatedAtDesc(1))
                .thenReturn(Optional.empty());
        // Set an impossible 1-minute window that is definitely not now
        java.time.LocalTime currentIst = java.time.LocalTime.now(LibraryService.IST_ZONE);
        java.time.LocalTime closedOpen = currentIst.minusHours(4);
        java.time.LocalTime closedClose = currentIst.minusHours(2);
        when(scheduleRepository.findFirstByOrderByIdAsc()).thenReturn(Optional.of(
                new com.tift.library.entity.LibraryOperatingSchedule(closedOpen.toString().substring(0, 5), closedClose.toString().substring(0, 5))
        ));

        IllegalStateException ex = assertThrows(IllegalStateException.class, () -> {
            libraryService.enterSession("testuser");
        });
        assertTrue(ex.getMessage().contains("Library is closed"));
    }
}
