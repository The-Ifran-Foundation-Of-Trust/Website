package com.tift.library.controller;

import com.tift.library.dto.LibraryStatsDto;
import com.tift.library.service.LibraryService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/library")
public class LibraryController {

    private final LibraryService libraryService;

    public LibraryController(LibraryService libraryService) {
        this.libraryService = libraryService;
    }

    /**
     * GET /api/v1/library/attendance/check
     * Role: LIBRARY_STUDENT
     * Returns: { "marked": true|false }
     */
    @GetMapping("/attendance/check")
    public ResponseEntity<Map<String, Object>> checkAttendance(Authentication authentication) {
        return ResponseEntity.ok(libraryService.checkTodayAttendance(authentication.getName()));
    }

    /**
     * POST /api/v1/library/attendance/mark
     * Role: LIBRARY_STUDENT
     * Returns: { "success": true, "message": "..." } or 400 if already marked today
     */
    @PostMapping("/attendance/mark")
    public ResponseEntity<Map<String, Object>> markAttendance(Authentication authentication) {
        return ResponseEntity.ok(libraryService.markAttendance(authentication.getName()));
    }

    /**
     * GET /api/v1/library/stats
     * Role: LIBRARY_STUDENT
     * Returns: LibraryStatsDto with streak, rank, weeklyStats
     */
    @GetMapping("/stats")
    public ResponseEntity<LibraryStatsDto> getStats(Authentication authentication) {
        return ResponseEntity.ok(libraryService.getStats(authentication.getName()));
    }

    /**
     * GET /api/v1/library/leaderboard (also /api/v1/library/students)
     * Role: LIBRARY_STUDENT, ADMIN
     */
    @GetMapping({"/leaderboard", "/students"})
    public ResponseEntity<List<com.tift.library.dto.LibraryLeaderboardDto>> getLeaderboard() {
        return ResponseEntity.ok(libraryService.getLeaderboard());
    }

    @GetMapping("/students/{id}/analytics")
    public ResponseEntity<com.tift.library.dto.LibraryMemberAnalyticsDto> getMemberAnalytics(@PathVariable Integer id) {
        return ResponseEntity.ok(libraryService.getMemberAnalytics(id));
    }

    @GetMapping("/session/current")
    public ResponseEntity<Map<String, Object>> getCurrentSession(Authentication authentication) {
        return ResponseEntity.ok(libraryService.getCurrentSession(authentication.getName()));
    }

    @PostMapping("/session/enter")
    public ResponseEntity<Map<String, Object>> enterSession(Authentication authentication) {
        return ResponseEntity.ok(libraryService.enterSession(authentication.getName()));
    }

    @PostMapping("/session/exit")
    public ResponseEntity<Map<String, Object>> exitSession(Authentication authentication) {
        return ResponseEntity.ok(libraryService.exitSession(authentication.getName()));
    }

    @GetMapping("/operating-hours")
    public ResponseEntity<Map<String, Object>> getOperatingHours() {
        return ResponseEntity.ok(libraryService.getOperatingSchedule());
    }

    @PutMapping("/admin/operating-hours")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> updateOperatingHours(@RequestBody Map<String, String> body) {
        return ResponseEntity.ok(libraryService.updateOperatingSchedule(body.get("openTime"), body.get("closeTime")));
    }

    /**
     * GET /api/v1/admin/library/attendance
     * Role: ADMIN
     */
    @GetMapping("/admin/attendance")
    public ResponseEntity<com.tift.library.dto.AdminLibraryAttendanceDto> getAdminGlobalAttendance() {
        return ResponseEntity.ok(libraryService.getAdminGlobalAttendance());
    }
}
