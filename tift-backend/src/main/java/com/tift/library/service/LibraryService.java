package com.tift.library.service;

import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.library.dto.LibraryStatsDto;
import com.tift.library.entity.LibraryOperatingSchedule;
import com.tift.library.entity.LibraryVisit;
import com.tift.library.repository.LibraryOperatingScheduleRepository;
import com.tift.library.repository.LibraryVisitRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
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

    public static final ZoneId IST_ZONE = ZoneId.of("Asia/Kolkata");

    public static boolean isWithinOperatingHours(LocalTime nowTime, LocalTime open, LocalTime close) {
        if (open.equals(close)) {
            return true; // 24-hour operation
        }
        if (open.isBefore(close)) {
            // Daytime schedule (e.g. 08:00 to 20:00)
            return !nowTime.isBefore(open) && !nowTime.isAfter(close);
        } else {
            // Overnight schedule (e.g. 22:00 to 08:00)
            return !nowTime.isBefore(open) || !nowTime.isAfter(close);
        }
    }

    private final LibraryVisitRepository libraryVisitRepository;
    private final StudentRepository studentRepository;
    private final LibraryVisitInserter libraryVisitInserter;
    private final LibraryOperatingScheduleRepository scheduleRepository;

    public LibraryService(LibraryVisitRepository libraryVisitRepository,
                          StudentRepository studentRepository,
                          LibraryVisitInserter libraryVisitInserter,
                          LibraryOperatingScheduleRepository scheduleRepository) {
        this.libraryVisitRepository = libraryVisitRepository;
        this.studentRepository = studentRepository;
        this.libraryVisitInserter = libraryVisitInserter;
        this.scheduleRepository = scheduleRepository;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getOperatingSchedule() {
        LibraryOperatingSchedule sched = scheduleRepository.findFirstByOrderByIdAsc()
                .orElse(new LibraryOperatingSchedule("08:00", "20:00"));
        return Map.of("openTime", sched.getOpenTime(), "closeTime", sched.getCloseTime());
    }

    @Transactional
    public Map<String, Object> updateOperatingSchedule(String openTime, String closeTime) {
        String finalOpen = (openTime != null && !openTime.isBlank()) ? openTime : "08:00";
        String finalClose = (closeTime != null && !closeTime.isBlank()) ? closeTime : "20:00";
        LibraryOperatingSchedule sched = scheduleRepository.findFirstByOrderByIdAsc()
                .orElseGet(() -> new LibraryOperatingSchedule(finalOpen, finalClose));
        sched.setOpenTime(finalOpen);
        sched.setCloseTime(finalClose);
        LibraryOperatingSchedule saved = scheduleRepository.save(sched);
        return Map.of("success", true, "openTime", saved.getOpenTime(), "closeTime", saved.getCloseTime());
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getCurrentSession(String username) {
        StudentEntity student = resolveStudent(username);
        Optional<LibraryVisit> activeOpt = libraryVisitRepository
                .findFirstByStudentIdAndCheckOutTimeIsNullOrderByCreatedAtDesc(student.getId());
        if (activeOpt.isEmpty()) {
            return Map.of("active", false);
        }
        LibraryVisit visit = activeOpt.get();
        long elapsedSec = java.time.Duration.between(visit.getCreatedAt(), LocalDateTime.now(IST_ZONE)).getSeconds();
        return Map.of(
                "active", true,
                "visitId", visit.getId() != null ? visit.getId() : 0,
                "entryTime", visit.getCreatedAt().toString(),
                "elapsedSeconds", elapsedSec,
                "durationMinutes", (int) (elapsedSec / 60)
        );
    }

    @Transactional
    public Map<String, Object> enterSession(String username) {
        StudentEntity student = resolveStudent(username);
        Optional<LibraryVisit> activeOpt = libraryVisitRepository
                .findFirstByStudentIdAndCheckOutTimeIsNullOrderByCreatedAtDesc(student.getId());
        if (activeOpt.isPresent()) {
            LibraryVisit active = activeOpt.get();
            return Map.of(
                    "success", true,
                    "active", true,
                    "message", "Active session already in progress.",
                    "visitId", active.getId() != null ? active.getId() : 0,
                    "entryTime", active.getCreatedAt().toString()
            );
        }

        // Validate current time against Operating Schedule
        Map<String, Object> sched = getOperatingSchedule();
        try {
            LocalTime open = LocalTime.parse(sched.get("openTime").toString());
            LocalTime close = LocalTime.parse(sched.get("closeTime").toString());
            LocalTime nowTime = LocalTime.now(IST_ZONE);
            if (!isWithinOperatingHours(nowTime, open, close)) {
                throw new IllegalStateException("Library is closed. Operating hours are " + open + " to " + close);
            }
        } catch (java.time.format.DateTimeParseException ignored) {}

        LocalDate today = LocalDate.now(IST_ZONE);
        LibraryVisit visit = new LibraryVisit();
        visit.setStudent(student);
        visit.setVisitDate(today);
        visit.setHoursStudied(0.0);
        visit.setDurationMinutes(0);
        visit.setAttended(false);
        visit.setCreatedAt(LocalDateTime.now(IST_ZONE));
        visit.setCheckOutTime(null);

        LibraryVisit saved = libraryVisitRepository.save(visit);
        return Map.of(
                "success", true,
                "active", true,
                "message", "Library entry registered.",
                "visitId", saved.getId() != null ? saved.getId() : 0,
                "entryTime", saved.getCreatedAt().toString()
        );
    }

    @Transactional
    public Map<String, Object> exitSession(String username) {
        StudentEntity student = resolveStudent(username);
        Optional<LibraryVisit> activeOpt = libraryVisitRepository
                .findFirstByStudentIdAndCheckOutTimeIsNullOrderByCreatedAtDesc(student.getId());
        if (activeOpt.isEmpty()) {
            return Map.of("success", false, "message", "No active library session found.");
        }

        LibraryVisit visit = activeOpt.get();
        LocalDateTime now = LocalDateTime.now(IST_ZONE);

        // Operating hours capping
        Map<String, Object> sched = getOperatingSchedule();
        LocalDateTime effectiveExit = now;
        try {
            LocalTime open = LocalTime.parse(sched.get("openTime").toString());
            LocalTime close = LocalTime.parse(sched.get("closeTime").toString());
            if (!open.equals(close)) {
                LocalDateTime closeDateTime;
                if (open.isBefore(close)) {
                    // Daytime schedule (e.g. 08:00 to 20:00)
                    closeDateTime = visit.getCreatedAt().toLocalDate().atTime(close);
                } else {
                    // Overnight schedule (e.g. 22:00 to 08:00)
                    // If checked in before midnight (>= open), close is next day at close time
                    // If checked in after midnight (< close), close is same day at close time
                    if (!visit.getCreatedAt().toLocalTime().isBefore(open)) {
                        closeDateTime = visit.getCreatedAt().toLocalDate().plusDays(1).atTime(close);
                    } else {
                        closeDateTime = visit.getCreatedAt().toLocalDate().atTime(close);
                    }
                }
                if (now.isAfter(closeDateTime)) {
                    effectiveExit = closeDateTime;
                }
            }
        } catch (Exception ignored) {}

        int durationMinutes = (int) java.time.Duration.between(visit.getCreatedAt(), effectiveExit).toMinutes();
        if (durationMinutes < 0) durationMinutes = 0;

        // 30-Minute Continuous Attendance Threshold Rule
        boolean attended = durationMinutes >= 30;
        double hours = Math.round((durationMinutes / 60.0) * 10.0) / 10.0;

        visit.setCheckOutTime(effectiveExit);
        visit.setDurationMinutes(durationMinutes);
        visit.setHoursStudied(hours);
        visit.setAttended(attended);
        libraryVisitRepository.save(visit);

        return Map.of(
                "success", true,
                "active", false,
                "message", "Library exit registered.",
                "durationMinutes", durationMinutes,
                "hoursStudied", hours,
                "attended", attended
        );
    }

    /**
     * Check if library attendance has been marked for today.
     * Returns a map with "marked": true|false for the frontend.
     */
    @Transactional(readOnly = true)
    public Map<String, Object> checkTodayAttendance(String username) {
        StudentEntity student = resolveStudent(username);
        boolean marked = libraryVisitRepository
                .findByStudentIdAndVisitDate(student.getId(), LocalDate.now(IST_ZONE))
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
        LocalDate today = LocalDate.now(IST_ZONE);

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
        LocalDate today = LocalDate.now(IST_ZONE);

        List<LibraryVisit> allVisits = libraryVisitRepository
                .findByStudentIdOrderByVisitDateDesc(student.getId());

        Set<LocalDate> visitedDates = allVisits.stream()
                .filter(v -> Boolean.TRUE.equals(v.getAttended()) || (v.getHoursStudied() != null && v.getHoursStudied() >= 0.5) || (v.getDurationMinutes() != null && v.getDurationMinutes() >= 30))
                .map(LibraryVisit::getVisitDate)
                .collect(Collectors.toSet());

        // Streak: consecutive qualifying visits ending today (or yesterday if today not yet marked)
        int streak = 0;
        LocalDate d = today;
        if (!visitedDates.contains(d) && visitedDates.contains(d.minusDays(1))) {
            d = d.minusDays(1);
        }
        while (visitedDates.contains(d)) {
            streak++;
            d = d.minusDays(1);
        }

        // Rank: count students whose monthly qualifying visit count exceeds this student's count
        LocalDate monthStart = today.withDayOfMonth(1);
        long myMonthlyCount = allVisits.stream()
                .filter(v -> !v.getVisitDate().isBefore(monthStart) && !v.getVisitDate().isAfter(today))
                .filter(v -> Boolean.TRUE.equals(v.getAttended()) || (v.getHoursStudied() != null && v.getHoursStudied() >= 0.5) || (v.getDurationMinutes() != null && v.getDurationMinutes() >= 30))
                .count();

        // Fetch ALL visits across the full current month for all students (not just one day)
        List<LibraryVisit> allMonthVisits = libraryVisitRepository.findByVisitDateBetween(monthStart, today);
        Map<Integer, Long> studentCounts = allMonthVisits.stream()
                .filter(v -> Boolean.TRUE.equals(v.getAttended()) || (v.getHoursStudied() != null && v.getHoursStudied() >= 0.5) || (v.getDurationMinutes() != null && v.getDurationMinutes() >= 30))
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
        LocalDate today = LocalDate.now(IST_ZONE);
        LocalDate monthStart = today.withDayOfMonth(1);

        List<Object[]> statsList = libraryVisitRepository.findLeaderboardStatsByDateBetween(monthStart, today);
        Map<Integer, Object[]> statsByStudent = statsList.stream()
                .collect(Collectors.toMap(r -> (Integer) r[0], r -> r));

        // Fetch recent visits to calculate 7-day continuous streaks
        List<LibraryVisit> recentVisits = libraryVisitRepository.findByVisitDateBetween(today.minusDays(90), today);
        Map<Integer, Set<LocalDate>> qualifiedDatesByStudent = recentVisits.stream()
                .filter(v -> Boolean.TRUE.equals(v.getAttended()) || (v.getHoursStudied() != null && v.getHoursStudied() >= 0.5) || (v.getDurationMinutes() != null && v.getDurationMinutes() >= 30))
                .collect(Collectors.groupingBy(
                        v -> v.getStudent().getId(),
                        Collectors.mapping(LibraryVisit::getVisitDate, Collectors.toSet())
                ));

        List<com.tift.library.dto.LibraryLeaderboardDto> leaderboard = new ArrayList<>();

        for (Object[] row : rows) {
            Integer studentId = (Integer) row[0];
            String name      = (String)  row[1];
            String username  = (String)  row[2];
            String rollNo    = row.length > 4 && row[4] != null ? (String) row[4] : ("LIB-" + String.format("%02d", studentId));

            Object[] stat = statsByStudent.get(studentId);
            double totalHours = 0.0;
            long visitCount = 0;
            if (stat != null) {
                totalHours = ((Number) stat[1]).doubleValue();
                visitCount = ((Number) stat[2]).longValue();
                if (totalHours == 0.0 && visitCount > 0) {
                    totalHours = visitCount * 1.5;
                }
            }

            // 7-day continuous streak: consecutive qualified days ending today or yesterday
            Set<LocalDate> qualifiedDates = qualifiedDatesByStudent.getOrDefault(studentId, Set.of());
            int streak = 0;
            LocalDate d = today;
            if (!qualifiedDates.contains(d) && qualifiedDates.contains(d.minusDays(1))) {
                d = d.minusDays(1);
            }
            while (qualifiedDates.contains(d)) {
                streak++;
                d = d.minusDays(1);
            }

            leaderboard.add(new com.tift.library.dto.LibraryLeaderboardDto(
                    0, studentId, name, username, rollNo, streak + " Days", Math.round(totalHours * 10.0) / 10.0
            ));
        }

        // Two-tier sorting: 1st by streak (descending), 2nd by totalHours (descending)
        leaderboard.sort((a, b) -> {
            int streakA = Integer.parseInt(a.getStreak().split(" ")[0]);
            int streakB = Integer.parseInt(b.getStreak().split(" ")[0]);
            int cmpStreak = Integer.compare(streakB, streakA);
            if (cmpStreak != 0) return cmpStreak;
            return Double.compare(b.getHours(), a.getHours());
        });

        for (int i = 0; i < leaderboard.size(); i++) {
            leaderboard.get(i).setRank(i + 1);
        }

        return leaderboard;
    }

    @Transactional(readOnly = true)
    public com.tift.library.dto.LibraryMemberAnalyticsDto getMemberAnalytics(Integer studentId) {
        StudentEntity student = studentRepository.findById(studentId)
                .orElseThrow(() -> new EntityNotFoundException("Student not found with ID: " + studentId));

        boolean isLibraryStudent = "Library".equalsIgnoreCase(student.getClassName())
                || (student.getRollNo() != null && student.getRollNo().startsWith("LIB-"));
        if (!isLibraryStudent) {
            throw new EntityNotFoundException("Library student not found with ID: " + studentId);
        }

        LocalDate today = LocalDate.now(IST_ZONE);
        List<LibraryVisit> allVisits = libraryVisitRepository.findByStudentIdOrderByVisitDateDesc(student.getId());

        // Compute current streak and longest streak over all time
        Set<LocalDate> qualifiedDates = allVisits.stream()
                .filter(v -> Boolean.TRUE.equals(v.getAttended()) || (v.getHoursStudied() != null && v.getHoursStudied() >= 0.5) || (v.getDurationMinutes() != null && v.getDurationMinutes() >= 30))
                .map(LibraryVisit::getVisitDate)
                .collect(Collectors.toSet());

        int currentStreak = 0;
        LocalDate d = today;
        if (!qualifiedDates.contains(d) && qualifiedDates.contains(d.minusDays(1))) {
            d = d.minusDays(1);
        }
        while (qualifiedDates.contains(d)) {
            currentStreak++;
            d = d.minusDays(1);
        }

        // Longest streak calculation
        List<LocalDate> sortedDates = qualifiedDates.stream().sorted().toList();
        int longestStreak = 0;
        int tempStreak = 0;
        LocalDate prev = null;
        for (LocalDate date : sortedDates) {
            if (prev == null || date.equals(prev.plusDays(1))) {
                tempStreak++;
            } else if (!date.equals(prev)) {
                tempStreak = 1;
            }
            if (tempStreak > longestStreak) {
                longestStreak = tempStreak;
            }
            prev = date;
        }

        int totalDaysAttended = qualifiedDates.size();
        double totalHours = allVisits.stream()
                .mapToDouble(v -> v.getHoursStudied() != null ? v.getHoursStudied() : 0.0)
                .sum();
        totalHours = Math.round(totalHours * 10.0) / 10.0;

        // Average duration
        double avgMinutes = allVisits.stream()
                .filter(v -> v.getDurationMinutes() != null && v.getDurationMinutes() > 0)
                .mapToInt(LibraryVisit::getDurationMinutes)
                .average()
                .orElse(allVisits.isEmpty() ? 0 : 45.0);
        int avgM = (int) Math.round(avgMinutes);
        String avgDuration = avgM >= 60 ? (avgM / 60) + "h " + (avgM % 60) + "m" : avgM + "m";

        // Weekly hours (Mon-Sun of current week)
        LocalDate weekStart = today.with(DayOfWeek.MONDAY);
        List<com.tift.library.dto.LibraryMemberAnalyticsDto.DailyHoursDto> weeklyHours = new ArrayList<>();
        for (int i = 0; i < 7; i++) {
            LocalDate day = weekStart.plusDays(i);
            String dayName = day.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            double h = allVisits.stream()
                    .filter(v -> v.getVisitDate().equals(day))
                    .mapToDouble(v -> v.getHoursStudied() != null ? v.getHoursStudied() : 0.0)
                    .sum();
            weeklyHours.add(new com.tift.library.dto.LibraryMemberAnalyticsDto.DailyHoursDto(dayName, Math.round(h * 10.0) / 10.0));
        }

        // Recent visits list (top 15)
        List<com.tift.library.dto.LibraryMemberAnalyticsDto.RecentVisitDto> recentList = allVisits.stream()
                .limit(15)
                .map(v -> {
                    String dateStr = v.getVisitDate().toString();
                    String entryStr = v.getCreatedAt() != null ? v.getCreatedAt().toLocalTime().toString().substring(0, 5) : "--:--";
                    String exitStr = v.getCheckOutTime() != null ? v.getCheckOutTime().toLocalTime().toString().substring(0, 5) : "--:--";
                    int duration = v.getDurationMinutes() != null ? v.getDurationMinutes() : (int) Math.round((v.getHoursStudied() != null ? v.getHoursStudied() : 0.0) * 60);
                    boolean att = Boolean.TRUE.equals(v.getAttended()) || duration >= 30;
                    return new com.tift.library.dto.LibraryMemberAnalyticsDto.RecentVisitDto(
                            v.getId(), dateStr, entryStr, exitStr, duration, v.getHoursStudied() != null ? v.getHoursStudied() : (duration / 60.0), att
                    );
                })
                .toList();

        // Calculate rank from leaderboard
        List<com.tift.library.dto.LibraryLeaderboardDto> leaderboard = getLeaderboard();
        int rank = leaderboard.stream()
                .filter(l -> l.getId().equals(studentId))
                .findFirst()
                .map(com.tift.library.dto.LibraryLeaderboardDto::getRank)
                .orElse(leaderboard.size() + 1);

        String roll = student.getRollNo() != null ? student.getRollNo() : ("LIB-" + String.format("%02d", student.getId()));

        return new com.tift.library.dto.LibraryMemberAnalyticsDto(
                student.getId(), student.getName(), student.getUsername(), roll,
                rank, currentStreak, longestStreak, totalDaysAttended, totalHours,
                avgDuration, weeklyHours, recentList
        );
    }

    @Transactional(readOnly = true)
    public com.tift.library.dto.AdminLibraryAttendanceDto getAdminGlobalAttendance() {
        LocalDate today = LocalDate.now(IST_ZONE);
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

        // Helper record for live activity events
        record ActivityEvent(LocalDateTime dt, String studentName, String username, String action) {}

        List<ActivityEvent> events = new ArrayList<>();
        for (LibraryVisit v : weekVisits) {
            String studentName = v.getStudent() != null ? v.getStudent().getName() : "Student";
            String username = v.getStudent() != null ? v.getStudent().getUsername() : null;

            if (v.getCreatedAt() != null) {
                events.add(new ActivityEvent(v.getCreatedAt(), studentName, username, "entered"));
            }
            if (v.getCheckOutTime() != null) {
                events.add(new ActivityEvent(v.getCheckOutTime(), studentName, username, "exited"));
            }
        }

        // Sort chronologically descending (newest activity first)
        events.sort((a, b) -> b.dt().compareTo(a.dt()));

        DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("hh:mm a", Locale.ENGLISH);
        DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("dd-MM-yyyy", Locale.ENGLISH);
        DateTimeFormatter fullFormatter = DateTimeFormatter.ofPattern("hh:mm a, dd-MM-yyyy", Locale.ENGLISH);

        List<com.tift.library.dto.AdminLibraryAttendanceDto.LiveActivityItem> liveActivity = new ArrayList<>();
        int idCounter = 1;
        for (ActivityEvent e : events) {
            String timeStr = e.dt().format(timeFormatter);
            String dateStr = e.dt().format(dateFormatter);
            String timestampStr = e.dt().format(fullFormatter);
            liveActivity.add(new com.tift.library.dto.AdminLibraryAttendanceDto.LiveActivityItem(
                    idCounter++, e.studentName(), e.username(), e.action(), timeStr, dateStr, timestampStr
            ));
            if (liveActivity.size() >= 20) break;
        }

        return new com.tift.library.dto.AdminLibraryAttendanceDto(todayVisitsCount, weeklyVisitsCount, liveActivity, weeklyData);
    }

    private StudentEntity resolveStudent(String username) {
        return studentRepository.findByUsername(username)
                .orElseThrow(() -> new EntityNotFoundException("Student not found: " + username));
    }
}
