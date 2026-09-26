package com.tift.attendance.service;

import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.attendance.entity.AttendanceRecordEntity;
import com.tift.attendance.repository.AttendanceRecordRepository;
import com.tift.auth.entity.User;
import com.tift.auth.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AttendanceService {

    private static final ZoneId IST_ZONE = ZoneId.of("Asia/Kolkata");

    private final AttendanceRecordRepository attendanceRecordRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;

    public AttendanceService(AttendanceRecordRepository attendanceRecordRepository,
                             StudentRepository studentRepository,
                             UserRepository userRepository) {
        this.attendanceRecordRepository = attendanceRecordRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void saveBatchAttendance(LocalDate date, Map<Integer, String> studentStatusMap) {
        if (studentStatusMap == null || studentStatusMap.isEmpty()) {
            return;
        }

        Set<Integer> studentIds = studentStatusMap.keySet();

        Map<Integer, StudentEntity> studentMap = studentRepository.findAllById(studentIds).stream()
                .collect(Collectors.toMap(StudentEntity::getId, s -> s));

        Map<Integer, AttendanceRecordEntity> existingRecordMap = attendanceRecordRepository.findByStudentIdInAndDate(studentIds, date).stream()
                .collect(Collectors.toMap(r -> r.getStudent().getId(), r -> r));

        List<AttendanceRecordEntity> recordsToSave = new ArrayList<>();

        for (Map.Entry<Integer, String> entry : studentStatusMap.entrySet()) {
            Integer studentId = entry.getKey();
            String status = entry.getValue();

            StudentEntity student = studentMap.get(studentId);
            if (student == null) {
                throw new EntityNotFoundException("Student not found: " + studentId);
            }

            AttendanceRecordEntity record = existingRecordMap.get(studentId);
            if (record == null) {
                record = new AttendanceRecordEntity(student, date, status, null);
            } else {
                record.setStatus(status);
            }

            recordsToSave.add(record);
        }

        attendanceRecordRepository.saveAll(recordsToSave);
    }

    @Transactional(readOnly = true)
    public List<AttendanceRecordEntity> getCalendarForAuthenticatedStudent(Integer studentId, LocalDate startDate, LocalDate endDate) {
        if (ChronoUnit.DAYS.between(startDate, endDate) > 90) {
            throw new IllegalArgumentException("Date range cannot exceed 90 days");
        }
        return attendanceRecordRepository.findByStudentIdAndDateBetween(studentId, startDate, endDate);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getCalendarDtoForStudent(String username, LocalDate startDate, LocalDate endDate) {
        if (ChronoUnit.DAYS.between(startDate, endDate) > 90) {
            throw new IllegalArgumentException("Date range cannot exceed 90 days");
        }
        
        StudentEntity student = studentRepository.findByUsername(username)
                .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Student not found: " + username));

        Map<LocalDate, String> recordsByDate = attendanceRecordRepository.findByStudentIdAndDateBetween(student.getId(), startDate, endDate)
                .stream()
                .collect(Collectors.toMap(
                        AttendanceRecordEntity::getDate,
                        r -> r.getStatus().toLowerCase(),
                        (existing, replacement) -> existing
                ));

        LocalDate today = LocalDate.now(IST_ZONE);
        List<Map<String, Object>> result = new ArrayList<>();
        LocalDate cur = startDate;
        while (!cur.isAfter(endDate)) {
            String status;
            if (recordsByDate.containsKey(cur)) {
                status = recordsByDate.get(cur);
            } else if (cur.getDayOfWeek() == DayOfWeek.FRIDAY || cur.getDayOfWeek() == DayOfWeek.SUNDAY) {
                status = "holiday";
            } else if (cur.isAfter(today)) {
                status = "future";
            } else {
                status = "unmarked";
            }

            result.add(Map.of(
                    "day", cur.getDayOfMonth(),
                    "date", cur.toString(),
                    "status", status
            ));
            cur = cur.plusDays(1);
        }
        return result;
    }

    @Transactional(readOnly = true)
    public com.tift.attendance.dto.TeacherDashboardStatsDto getTeacherDashboardStats() {
        return getTeacherDashboardStats(null);
    }

    @Transactional(readOnly = true)
    public com.tift.attendance.dto.TeacherDashboardStatsDto getTeacherDashboardStats(String teacherUsername) {
        List<String> assignedClasses = resolveTeacherAssignedClasses(teacherUsername);
        LocalDate today = LocalDate.now();
        List<AttendanceRecordEntity> todayRecords = attendanceRecordRepository.findByDate(today).stream()
                .filter(r -> r.getStudent() != null && r.getStudent().getClassName() != null && assignedClasses.contains(r.getStudent().getClassName()))
                .collect(Collectors.toList());

        int present = 0;
        int absent = 0;

        for (AttendanceRecordEntity record : todayRecords) {
            if ("PRESENT".equalsIgnoreCase(record.getStatus())) {
                present++;
            } else if ("ABSENT".equalsIgnoreCase(record.getStatus())) {
                absent++;
            }
        }

        int total = present + absent;
        double pct = (total > 0) ? Math.round(((double) present / total) * 100.0 * 10.0) / 10.0 : 0.0;
        int totalStudents = assignedClasses.isEmpty() ? 0 : (int) studentRepository.countByClassNameIn(assignedClasses);

        return new com.tift.attendance.dto.TeacherDashboardStatsDto(totalStudents, present, absent, pct);
    }

    @Transactional(readOnly = true)
    public List<com.tift.attendance.dto.DailyAttendanceTrendDto> getTeacherAttendanceGraph() {
        return getTeacherAttendanceGraph(null);
    }

    @Transactional(readOnly = true)
    public List<com.tift.attendance.dto.DailyAttendanceTrendDto> getTeacherAttendanceGraph(String teacherUsername) {
        List<String> assignedClasses = resolveTeacherAssignedClasses(teacherUsername);
        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(6);
        List<AttendanceRecordEntity> records = attendanceRecordRepository.findByDateBetween(startDate, today).stream()
                .filter(r -> r.getStudent() != null && r.getStudent().getClassName() != null && assignedClasses.contains(r.getStudent().getClassName()))
                .collect(Collectors.toList());

        Map<LocalDate, List<AttendanceRecordEntity>> groupedByDate = records.stream()
                .collect(Collectors.groupingBy(AttendanceRecordEntity::getDate));

        List<com.tift.attendance.dto.DailyAttendanceTrendDto> result = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            List<AttendanceRecordEntity> dayRecords = groupedByDate.getOrDefault(d, List.of());

            int present = 0;
            int absent = 0;
            for (AttendanceRecordEntity r : dayRecords) {
                if ("PRESENT".equalsIgnoreCase(r.getStatus())) present++;
                else if ("ABSENT".equalsIgnoreCase(r.getStatus())) absent++;
            }
            int total = present + absent;
            double pct = (total > 0) ? Math.round(((double) present / total) * 100.0 * 10.0) / 10.0 : 0.0;
            String dayName = d.getDayOfWeek().name().substring(0, 3);

            result.add(new com.tift.attendance.dto.DailyAttendanceTrendDto(
                    d.toString(), dayName, present, absent, pct
            ));
        }

        return result;
    }

    private List<String> resolveTeacherAssignedClasses(String teacherUsername) {
        if (teacherUsername != null) {
            Optional<User> userOpt = userRepository.findByUsername(teacherUsername);
            if (userOpt.isPresent() && userOpt.get().getAssignedClasses() != null && !userOpt.get().getAssignedClasses().isBlank()) {
                return Arrays.stream(userOpt.get().getAssignedClasses().split(","))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .collect(Collectors.toList());
            }
        }
        return List.of("Class VI", "Class IX", "Class XI");
    }

    @Transactional(readOnly = true)
    public com.tift.attendance.dto.StudentAnalyticsDto getStudentAnalytics(Integer studentId) {
        StudentEntity student = studentRepository.findById(studentId)
                .orElseThrow(() -> new EntityNotFoundException("Student not found with ID: " + studentId));

        LocalDate today = LocalDate.now();
        LocalDate oneMonthAgo = today.minusDays(30);
        List<AttendanceRecordEntity> records = attendanceRecordRepository.findByStudentIdAndDateBetween(studentId, oneMonthAgo, today);

        int presentCount = 0;
        int totalClasses = records.size();

        for (AttendanceRecordEntity r : records) {
            if ("PRESENT".equalsIgnoreCase(r.getStatus())) presentCount++;
        }

        double pct = (totalClasses > 0) ? Math.round(((double) presentCount / totalClasses) * 100.0 * 10.0) / 10.0 : 0.0;

        // Calculate streaks
        records.sort((a, b) -> b.getDate().compareTo(a.getDate())); // descending
        int currentStreak = 0;
        int longestStreak = 0;
        int tempStreak = 0;

        boolean streakActive = true;
        for (AttendanceRecordEntity r : records) {
            if ("PRESENT".equalsIgnoreCase(r.getStatus())) {
                tempStreak++;
                if (streakActive) currentStreak++;
                if (tempStreak > longestStreak) longestStreak = tempStreak;
            } else {
                streakActive = false;
                tempStreak = 0;
            }
        }

        // Weekly trends (last 4 weeks)
        List<com.tift.attendance.dto.StudentAnalyticsDto.WeeklyTrendDto> weeklyTrend = new ArrayList<>();
        for (int i = 3; i >= 0; i--) {
            LocalDate start = today.minusWeeks(i + 1).plusDays(1);
            LocalDate end = today.minusWeeks(i);
            int wPresent = 0;
            int wAbsent = 0;
            for (AttendanceRecordEntity r : records) {
                if (!r.getDate().isBefore(start) && !r.getDate().isAfter(end)) {
                    if ("PRESENT".equalsIgnoreCase(r.getStatus())) wPresent++;
                    else if ("ABSENT".equalsIgnoreCase(r.getStatus())) wAbsent++;
                }
            }
            weeklyTrend.add(new com.tift.attendance.dto.StudentAnalyticsDto.WeeklyTrendDto("Week " + (4 - i), wPresent, wAbsent));
        }

        List<com.tift.attendance.dto.StudentAnalyticsDto.MonthlyDistributionDto> monthlyDist = List.of(
                new com.tift.attendance.dto.StudentAnalyticsDto.MonthlyDistributionDto(today.getMonth().name(), pct)
        );

        return new com.tift.attendance.dto.StudentAnalyticsDto(
                pct, currentStreak, longestStreak, presentCount, totalClasses, weeklyTrend, monthlyDist
        );
    }
}
