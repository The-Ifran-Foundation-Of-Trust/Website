package com.tift.student.controller;

import com.tift.academic.dto.ChangePasswordDto;
import com.tift.academic.dto.StudentDashboardStatsDto;
import com.tift.academic.dto.StudentProfileDto;
import com.tift.academic.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/student")
public class StudentDashboardController {

    private final StudentService studentService;

    public StudentDashboardController(StudentService studentService) {
        this.studentService = studentService;
    }

    /**
     * GET /api/v1/student/dashboard/stats
     * Role: STUDENT
     * Returns: StudentDashboardStatsDto with monthly attendance counts, streak, and pie chart
     */
    @GetMapping("/dashboard/stats")
    public ResponseEntity<StudentDashboardStatsDto> getDashboardStats(Authentication authentication) {
        return ResponseEntity.ok(studentService.getDashboardStats(authentication.getName()));
    }

    /**
     * GET /api/v1/student/profile
     * Role: STUDENT
     * Returns: StudentProfileDto with contact info, overall percentage, and monthly history
     */
    @GetMapping("/profile")
    public ResponseEntity<StudentProfileDto> getProfile(Authentication authentication) {
        return ResponseEntity.ok(studentService.getStudentProfile(authentication.getName()));
    }

    /**
     * POST /api/v1/student/change-password
     * Role: STUDENT
     * Body: { currentPassword, newPassword }
     * Returns: success confirmation or 400 if currentPassword is wrong
     */
    @PostMapping("/change-password")
    public ResponseEntity<Map<String, Object>> changePassword(
            @Valid @RequestBody ChangePasswordDto dto,
            Authentication authentication) {
        studentService.changePassword(authentication.getName(), dto.getCurrentPassword(), dto.getNewPassword(), dto.getEmail());
        return ResponseEntity.ok(Map.of("success", true, "message", "Account settings updated successfully."));
    }
}
