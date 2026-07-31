package com.tift.auth.controller;

import com.tift.auth.dto.VerificationResponseDto;
import com.tift.auth.service.AdminVerificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/verifications")
public class AdminVerificationController {

    private final AdminVerificationService adminVerificationService;

    public AdminVerificationController(AdminVerificationService adminVerificationService) {
        this.adminVerificationService = adminVerificationService;
    }

    /**
     * GET /api/v1/admin/verifications
     * Role: ADMIN
     * Returns: List of pending VerificationResponseDto
     */
    @GetMapping
    public ResponseEntity<List<VerificationResponseDto>> getPendingVerifications() {
        return ResponseEntity.ok(adminVerificationService.getPendingRequests());
    }

    /**
     * POST /api/v1/admin/verifications/{id}/approve
     * Role: ADMIN
     * Creates a User account from the RegistrationRequest (and StudentEntity if role is STUDENT).
     */
    @PostMapping("/{id}/approve")
    public ResponseEntity<Map<String, Object>> approveVerification(
            @PathVariable Integer id,
            @RequestBody(required = false) Map<String, String> body) {
        String assignedClass = null;
        if (body != null) {
            assignedClass = body.getOrDefault("assignedClass", body.get("class"));
        }
        VerificationResponseDto dto = adminVerificationService.approveRequest(id, assignedClass);
        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Verification request approved. Account created.",
                "username", dto.getUsername()
        ));
    }

    /**
     * POST /api/v1/admin/verifications/{id}/reject
     * Role: ADMIN
     */
    @PostMapping("/{id}/reject")
    public ResponseEntity<Map<String, Object>> rejectVerification(@PathVariable Integer id) {
        adminVerificationService.rejectRequest(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Verification request rejected."));
    }
}
