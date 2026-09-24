package com.tift.attendance.controller;

import com.tift.attendance.service.AttendanceService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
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

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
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
     * Query: ?period=week|month (defaults to month)
     * Returns: [{ "day": N, "status": "present|absent|holiday" }]
     */
    @GetMapping("/student/attendance/calendar")
    public ResponseEntity<List<Map<String, Object>>> getCalendar(
            @RequestParam(defaultValue = "month") String period,
            Authentication authentication) {

        String username = authentication.getName();
        LocalDate today = LocalDate.now(IST_ZONE);
        LocalDate startDate = period.equals("week") ? today.minusDays(6) : today.withDayOfMonth(1);
        LocalDate endDate = period.equals("week") ? today : today.withDayOfMonth(today.lengthOfMonth());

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
}
