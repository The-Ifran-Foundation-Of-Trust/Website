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
            @RequestBody(required = false) Map<String, Object> body) {
        String assignedClass = null;
        List<String> assignedClasses = null;
        if (body != null) {
            if (body.get("assignedClasses") instanceof List<?> list) {
                assignedClasses = list.stream().map(Object::toString).toList();
            } else if (body.get("assignedClasses") instanceof String str && !str.isBlank()) {
                assignedClasses = java.util.Arrays.stream(str.split(",")).map(String::trim).toList();
            }

            Object classObj = body.getOrDefault("assignedClass", body.get("class"));
            if (classObj != null) {
                assignedClass = classObj.toString();
            }
        }
        VerificationResponseDto dto = adminVerificationService.approveRequest(id, assignedClass, assignedClasses);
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
