package com.tift.library.service;

import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.library.dto.LibraryStatsDto;
import com.tift.library.entity.LibraryVisit;
import com.tift.library.repository.LibraryVisitRepository;
import jakarta.persistence.EntityNotFoundException;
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
import java.util.stream.Collectors;

@Service
public class LibraryService {

    private final LibraryVisitRepository libraryVisitRepository;
    private final StudentRepository studentRepository;

    public LibraryService(LibraryVisitRepository libraryVisitRepository,
                          StudentRepository studentRepository) {
        this.libraryVisitRepository = libraryVisitRepository;
        this.studentRepository = studentRepository;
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
            throw new IllegalArgumentException("Library attendance already marked for today.");
        }

        LibraryVisit visit = new LibraryVisit();
        visit.setStudent(student);
        visit.setVisitDate(today);
        visit.setHoursStudied(0.0);
        libraryVisitRepository.save(visit);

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

        // Streak: consecutive visits ending today
        int streak = 0;
        for (LocalDate d = today; ; d = d.minusDays(1)) {
            final LocalDate checkDate = d;
            boolean visited = allVisits.stream().anyMatch(v -> v.getVisitDate().equals(checkDate));
            if (visited) {
                streak++;
            } else {
                break;
            }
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

    private StudentEntity resolveStudent(String username) {
        return studentRepository.findByUsername(username)
                .orElseThrow(() -> new EntityNotFoundException("Student not found: " + username));
    }
}
