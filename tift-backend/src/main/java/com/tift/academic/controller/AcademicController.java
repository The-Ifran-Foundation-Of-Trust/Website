package com.tift.academic.controller;

import com.tift.academic.service.EnrollmentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class AcademicController {

    private final EnrollmentService enrollmentService;

    public AcademicController(EnrollmentService enrollmentService) {
        this.enrollmentService = enrollmentService;
    }

    @PostMapping("/teacher/applications/{id}/approve")
    public ResponseEntity<Void> approveApplication(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String rollNo = body.get("rollNo");
        enrollmentService.approveEnrollment(id, rollNo);
        return ResponseEntity.ok().build();
    }
}
