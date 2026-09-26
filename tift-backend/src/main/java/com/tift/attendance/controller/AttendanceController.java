package com.tift.attendance.controller;

import com.tift.attendance.dto.CsvExportPayload;
import com.tift.attendance.service.AttendanceCsvExportService;
import com.tift.attendance.service.AttendanceService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1")
public class AttendanceController {

    private static final ZoneId IST_ZONE = ZoneId.of("Asia/Kolkata");

    private final AttendanceService attendanceService;
    private final AttendanceCsvExportService attendanceCsvExportService;

    public AttendanceController(AttendanceService attendanceService, AttendanceCsvExportService attendanceCsvExportService) {
        this.attendanceService = attendanceService;
        this.attendanceCsvExportService = attendanceCsvExportService;
    }

    /**
     * POST /api/v1/classes/{className}/attendance
     * Role: TEACHER
     * Body: Map of studentId (as String key) to status ("PRESENT", "ABSENT", "HOLIDAY")
     * Query: ?date=2026-07-22 (optional, defaults to today)
     */
    @PostMapping("/classes/{className}/attendance")
    public ResponseEntity<Map<String, Object>> saveAttendance(
            @PathVariable String className,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestBody Map<String, String> statusMap) {

        LocalDate attendanceDate = (date != null) ? date : LocalDate.now(IST_ZONE);

        Map<Integer, String> studentStatusMap = statusMap.entrySet().stream()
                .collect(Collectors.toMap(e -> Integer.parseInt(e.getKey()), Map.Entry::getValue));

        attendanceService.saveBatchAttendance(attendanceDate, studentStatusMap);
        return ResponseEntity.ok(Map.of("success", true, "message", "Attendance records saved successfully."));
    }

    /**
     * GET /api/v1/student/attendance/calendar
     * Role: STUDENT
     * Query: ?period=week|month (defaults to month), ?year=YYYY, ?month=M
     * Returns: [{ "day": N, "date": "YYYY-MM-DD", "status": "present|absent|holiday|future|unmarked" }]
     */
    @GetMapping("/student/attendance/calendar")
    public ResponseEntity<List<Map<String, Object>>> getCalendar(
            @RequestParam(defaultValue = "month") String period,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month,
            Authentication authentication) {

        String username = authentication.getName();
        LocalDate today = LocalDate.now(IST_ZONE);

        LocalDate startDate;
        LocalDate endDate;

        if ("week".equalsIgnoreCase(period)) {
            startDate = today.minusDays(6);
            endDate = today;
        } else {
            int targetYear = (year != null && year > 2000) ? year : today.getYear();
            int targetMonth = (month != null && month >= 1 && month <= 12) ? month : today.getMonthValue();
            LocalDate monthStart = LocalDate.of(targetYear, targetMonth, 1);
            startDate = monthStart;
            endDate = monthStart.withDayOfMonth(monthStart.lengthOfMonth());
        }

        return ResponseEntity.ok(attendanceService.getCalendarDtoForStudent(username, startDate, endDate));
    }

    /**
     * GET /api/v1/teacher/dashboard/stats
     * Role: TEACHER
     */
    @GetMapping("/teacher/dashboard/stats")
    public ResponseEntity<com.tift.attendance.dto.TeacherDashboardStatsDto> getTeacherDashboardStats(Authentication authentication) {
        String teacherUsername = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(attendanceService.getTeacherDashboardStats(teacherUsername));
    }

    /**
     * GET /api/v1/teacher/dashboard/graph
     * Role: TEACHER
     */
    @GetMapping("/teacher/dashboard/graph")
    public ResponseEntity<List<com.tift.attendance.dto.DailyAttendanceTrendDto>> getTeacherAttendanceGraph(Authentication authentication) {
        String teacherUsername = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(attendanceService.getTeacherAttendanceGraph(teacherUsername));
    }

    /**
     * GET /api/v1/students/{id}/analytics
     * Role: TEACHER, ADMIN
     */
    @GetMapping("/students/{id}/analytics")
    public ResponseEntity<com.tift.attendance.dto.StudentAnalyticsDto> getStudentAnalytics(@PathVariable("id") Integer studentId) {
        return ResponseEntity.ok(attendanceService.getStudentAnalytics(studentId));
    }

    /**
     * GET /api/v1/attendance/export/class
     * Role: TEACHER, ADMIN
     */
    @GetMapping("/attendance/export/class")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<byte[]> exportClassAttendanceCsv(
            @RequestParam String className,
            @RequestParam(defaultValue = "month") String timeframe,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month,
            Authentication authentication) {

        String username = authentication != null ? authentication.getName() : null;
        boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));

        CsvExportPayload payload = attendanceCsvExportService.exportClassCsv(className, timeframe, year, month, username, isAdmin);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("text/csv;charset=utf-8"))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + payload.getFilename() + "\"")
                .body(payload.getContent());
    }

    /**
     * GET /api/v1/attendance/export/student
     * Role: STUDENT, ADMIN
     */
    @GetMapping("/attendance/export/student")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN')")
    public ResponseEntity<byte[]> exportStudentAttendanceCsv(
            @RequestParam(defaultValue = "month") String timeframe,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) String username,
            Authentication authentication) {

        boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));

        String targetUsername;
        if (isAdmin && username != null && !username.isBlank()) {
            targetUsername = username;
        } else {
            targetUsername = authentication != null ? authentication.getName() : null;
        }

        CsvExportPayload payload = attendanceCsvExportService.exportStudentCsv(targetUsername, timeframe, year, month);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("text/csv;charset=utf-8"))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + payload.getFilename() + "\"")
                .body(payload.getContent());
    }
}
