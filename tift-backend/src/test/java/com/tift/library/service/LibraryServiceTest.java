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

    @InjectMocks
    private LibraryService libraryService;

    private StudentEntity mockStudent;

    @BeforeEach
    void setUp() {
        mockStudent = new StudentEntity();
        mockStudent.setId(1);
        mockStudent.setUsername("testuser");
        mockStudent.setName("Test Student");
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

        Object[] studentRow = new Object[]{1, "Test Student", "student1", "Class IX", "101"};
        Object[] statRow = new Object[]{1, 2.0, 1L};
        List<Object[]> rows = List.<Object[]>of(studentRow);
        when(studentRepository.findAllForLeaderboard()).thenReturn(rows);
        when(libraryVisitRepository.findLeaderboardStatsByDateBetween(any(LocalDate.class), any(LocalDate.class))).thenReturn(List.<Object[]>of(statRow));

        List<LibraryLeaderboardDto> leaderboard = libraryService.getLeaderboard();

        assertEquals(1, leaderboard.size());
        assertEquals(1, leaderboard.get(0).getRank());
        assertEquals(2.0, leaderboard.get(0).getHours());
        assertEquals("Test Student", leaderboard.get(0).getName());
    }
}
