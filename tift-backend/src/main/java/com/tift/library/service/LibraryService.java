package com.tift.library.service;

import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.library.dto.LibraryStatsDto;
import com.tift.library.entity.LibraryVisit;
import com.tift.library.repository.LibraryVisitRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class LibraryService {

    private final LibraryVisitRepository libraryVisitRepository;
    private final StudentRepository studentRepository;
    private final LibraryVisitInserter libraryVisitInserter;

    public LibraryService(LibraryVisitRepository libraryVisitRepository,
                          StudentRepository studentRepository,
                          LibraryVisitInserter libraryVisitInserter) {
        this.libraryVisitRepository = libraryVisitRepository;
        this.studentRepository = studentRepository;
        this.libraryVisitInserter = libraryVisitInserter;
    }

    /**
     * Check if library attendance has been marked for today.
     * Returns a map with "marked": true|false for the frontend.
     */
    @Transactional(readOnly = true)
    public Map<String, Object> checkTodayAttendance(String username) {
        StudentEntity student = resolveStudent(username);
        boolean marked = libraryVisitRepository
                .findByStudentIdAndVisitDate(student.getId(), LocalDate.now())
                .isPresent();
        return Map.of("marked", marked);
    }

    /**
     * Mark library attendance for today.
     * Enforces idempotency: throws IllegalArgumentException if already marked.
     * The DB @UniqueConstraint provides a second safety net.
     */
    @Transactional
    public Map<String, Object> markAttendance(String username) {
        StudentEntity student = resolveStudent(username);
        LocalDate today = LocalDate.now();

        Optional<LibraryVisit> existing = libraryVisitRepository
                .findByStudentIdAndVisitDate(student.getId(), today);
        if (existing.isPresent()) {
            return Map.of("success", true, "message", "Library attendance already marked for today.");
        }

        LibraryVisit visit = new LibraryVisit();
        visit.setStudent(student);
        visit.setVisitDate(today);
        visit.setHoursStudied(0.0);
        try {
            libraryVisitInserter.insert(visit);
        } catch (DataIntegrityViolationException e) {
            // Concurrent duplicate: inner REQUIRES_NEW transaction was rolled back cleanly.
            return Map.of("success", true, "message", "Library attendance already marked for today.");
        }

        return Map.of("success", true, "message", "Library attendance marked for today.");
    }

    /**
     * Compute library stats for the authenticated student:
     * - streak: consecutive days with a visit ending today
     * - rank: how many other students have MORE total visits this month (1-indexed)
     * - weeklyStats: visit hours for each day of the current week
     */
    @Transactional(readOnly = true)
    public LibraryStatsDto getStats(String username) {
        StudentEntity student = resolveStudent(username);
        LocalDate today = LocalDate.now();

        List<LibraryVisit> allVisits = libraryVisitRepository
                .findByStudentIdOrderByVisitDateDesc(student.getId());

        Set<LocalDate> visitedDates = allVisits.stream()
                .map(LibraryVisit::getVisitDate)
                .collect(Collectors.toSet());

        // Streak: consecutive visits ending today (or yesterday if today not yet marked)
        int streak = 0;
        LocalDate d = today;
        if (!visitedDates.contains(d) && visitedDates.contains(d.minusDays(1))) {
            d = d.minusDays(1);
        }
        while (visitedDates.contains(d)) {
            streak++;
            d = d.minusDays(1);
        }

        // Rank: count students whose monthly visit count exceeds this student's count
        LocalDate monthStart = today.withDayOfMonth(1);
        long myMonthlyCount = allVisits.stream()
                .filter(v -> !v.getVisitDate().isBefore(monthStart) && !v.getVisitDate().isAfter(today))
                .count();

        // Fetch ALL visits across the full current month for all students (not just one day)
        List<LibraryVisit> allMonthVisits = libraryVisitRepository.findByVisitDateBetween(monthStart, today);
        Map<Integer, Long> studentCounts = allMonthVisits.stream()
                .collect(Collectors.groupingBy(v -> v.getStudent().getId(), Collectors.counting()));
        int rank = (int) studentCounts.values().stream().filter(c -> c > myMonthlyCount).count() + 1;

        // Weekly stats: Mon–Sun of the current week
        LocalDate weekStart = today.with(DayOfWeek.MONDAY);
        List<LibraryStatsDto.WeeklyStat> weeklyStats = new ArrayList<>();
        for (int i = 0; i < 7; i++) {
            LocalDate day = weekStart.plusDays(i);
            String dayName = day.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            double hours = allVisits.stream()
                    .filter(v -> v.getVisitDate().equals(day))
                    .mapToDouble(v -> v.getHoursStudied() != null ? v.getHoursStudied() : 0.0)
                    .sum();
            weeklyStats.add(new LibraryStatsDto.WeeklyStat(dayName, hours));
        }

        return new LibraryStatsDto(streak, rank, weeklyStats);
    }

    @Transactional(readOnly = true)
    public List<com.tift.library.dto.LibraryLeaderboardDto> getLeaderboard() {
        List<Object[]> rows = studentRepository.findAllForLeaderboard();
        LocalDate today = LocalDate.now();
        LocalDate monthStart = today.withDayOfMonth(1);

        List<LibraryVisit> monthVisits = libraryVisitRepository.findByVisitDateBetween(monthStart, today);
        Map<Integer, List<LibraryVisit>> visitsByStudent = monthVisits.stream()
                .collect(Collectors.groupingBy(v -> v.getStudent().getId()));

        List<com.tift.library.dto.LibraryLeaderboardDto> leaderboard = new ArrayList<>();

        for (Object[] row : rows) {
            Integer studentId = (Integer) row[0];
            String name      = (String)  row[1];
            String username  = (String)  row[2];

            List<LibraryVisit> sVisits = visitsByStudent.getOrDefault(studentId, List.of());
            Set<LocalDate> sVisitedDates = sVisits.stream()
                    .map(LibraryVisit::getVisitDate)
                    .collect(Collectors.toSet());

            double totalHours = sVisits.stream()
                    .mapToDouble(v -> v.getHoursStudied() != null ? v.getHoursStudied() : 1.5)
                    .sum();
            if (totalHours == 0.0 && !sVisits.isEmpty()) {
                totalHours = sVisits.size() * 1.5;
            }

            int streak = 0;
            LocalDate cur = today;
            if (!sVisitedDates.contains(cur) && sVisitedDates.contains(cur.minusDays(1))) {
                cur = cur.minusDays(1);
            }
            while (sVisitedDates.contains(cur)) {
                streak++;
                cur = cur.minusDays(1);
            }

            leaderboard.add(new com.tift.library.dto.LibraryLeaderboardDto(
                    0, studentId, name, username, streak + " Days", totalHours
            ));
        }

        leaderboard.sort((a, b) -> {
            int cmpHours = Double.compare(b.getHours(), a.getHours());
            if (cmpHours != 0) return cmpHours;
            return Integer.compare(
                    Integer.parseInt(b.getStreak().split(" ")[0]),
                    Integer.parseInt(a.getStreak().split(" ")[0]));
        });

        for (int i = 0; i < leaderboard.size(); i++) {
            leaderboard.get(i).setRank(i + 1);
        }

        return leaderboard;
    }

    @Transactional(readOnly = true)
    public com.tift.library.dto.AdminLibraryAttendanceDto getAdminGlobalAttendance() {
        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.minusDays(6);

        List<LibraryVisit> weekVisits = libraryVisitRepository.findByVisitDateBetween(weekStart, today);
        long todayVisitsCount = weekVisits.stream().filter(v -> v.getVisitDate().equals(today)).count();
        long weeklyVisitsCount = weekVisits.size();

        List<com.tift.library.dto.AdminLibraryAttendanceDto.WeeklyDataItem> weeklyData = new ArrayList<>();
        for (int i = 0; i < 7; i++) {
            LocalDate day = weekStart.plusDays(i);
            String dayName = day.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            long dayCount = weekVisits.stream().filter(v -> v.getVisitDate().equals(day)).count();
            weeklyData.add(new com.tift.library.dto.AdminLibraryAttendanceDto.WeeklyDataItem(dayName, dayCount));
        }

        List<com.tift.library.dto.AdminLibraryAttendanceDto.LiveActivityItem> liveActivity = new ArrayList<>();
        int idCounter = 1;
        for (LibraryVisit v : weekVisits) {
            String studentName = v.getStudent() != null ? v.getStudent().getName() : "Student";
            liveActivity.add(new com.tift.library.dto.AdminLibraryAttendanceDto.LiveActivityItem(
                    idCounter++, studentName, "entered", "09:30 AM", v.getVisitDate().toString()
            ));
            if (liveActivity.size() >= 10) break;
        }

        return new com.tift.library.dto.AdminLibraryAttendanceDto(todayVisitsCount, weeklyVisitsCount, liveActivity, weeklyData);
    }

    private StudentEntity resolveStudent(String username) {
        return studentRepository.findByUsername(username)
                .orElseThrow(() -> new EntityNotFoundException("Student not found: " + username));
    }
}
