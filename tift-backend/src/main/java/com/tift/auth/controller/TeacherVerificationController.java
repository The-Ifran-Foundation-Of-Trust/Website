package com.tift.auth.controller;

import com.tift.academic.dto.TeacherProfileDto;
import com.tift.academic.service.TeacherManagementService;
import com.tift.auth.dto.VerificationResponseDto;
import com.tift.auth.service.TeacherVerificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/teacher")
public class TeacherVerificationController {

    private final TeacherVerificationService teacherVerificationService;
    private final TeacherManagementService teacherManagementService;

    public TeacherVerificationController(TeacherVerificationService teacherVerificationService,
                                         TeacherManagementService teacherManagementService) {
        this.teacherVerificationService = teacherVerificationService;
        this.teacherManagementService = teacherManagementService;
    }

    /**
     * GET /api/v1/teacher/profile
     * Role: TEACHER
     * Returns profile details and assigned classes list.
     */
    @GetMapping("/profile")
    public ResponseEntity<TeacherProfileDto> getTeacherProfile(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(teacherManagementService.getTeacherProfile(username));
    }

    /**
     * GET /api/v1/teacher/verifications
     * Role: TEACHER
     * Returns pending verification requests matching teacher's assigned classes.
     */
    @GetMapping("/verifications")
    public ResponseEntity<List<VerificationResponseDto>> getTeacherVerifications(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(teacherVerificationService.getTeacherVerifications(username));
    }

    /**
     * POST /api/v1/teacher/verifications/{id}/accept
     * Role: TEACHER
     */
    @PostMapping("/verifications/{id}/accept")
    public ResponseEntity<Map<String, Object>> acceptVerification(@PathVariable Integer id, Authentication authentication) {
        String username = authentication.getName();
        VerificationResponseDto dto = teacherVerificationService.acceptRequest(id, username);
        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Student verification accepted successfully.",
                "username", dto.getUsername()
        ));
    }

    /**
     * POST /api/v1/teacher/verifications/{id}/reject
     * Role: TEACHER
     */
    @PostMapping("/verifications/{id}/reject")
    public ResponseEntity<Map<String, Object>> rejectVerification(@PathVariable Integer id, Authentication authentication) {
        String username = authentication.getName();
        teacherVerificationService.rejectRequest(id, username);
        return ResponseEntity.ok(Map.of("success", true, "message", "Student verification rejected successfully."));
    }
}
