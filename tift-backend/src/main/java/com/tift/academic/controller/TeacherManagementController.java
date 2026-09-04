package com.tift.academic.controller;

import com.tift.academic.dto.TeacherDto;
import com.tift.academic.service.TeacherManagementService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/teachers")
public class TeacherManagementController {

    private final TeacherManagementService teacherManagementService;

    public TeacherManagementController(TeacherManagementService teacherManagementService) {
        this.teacherManagementService = teacherManagementService;
    }

    /**
     * GET /api/v1/admin/teachers
     * Role: ADMIN
     */
    @GetMapping
    public ResponseEntity<List<TeacherDto>> getAllTeachers() {
        return ResponseEntity.ok(teacherManagementService.getAllTeachers());
    }

    /**
     * PUT /api/v1/admin/teachers/{id}
     * Role: ADMIN
     */
    @PutMapping("/{id}")
    public ResponseEntity<TeacherDto> updateTeacher(@PathVariable Integer id, @Valid @RequestBody TeacherDto dto) {
        return ResponseEntity.ok(teacherManagementService.updateTeacher(id, dto));
    }

    /**
     * DELETE /api/v1/admin/teachers/{id}
     * Role: ADMIN
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteTeacher(@PathVariable Integer id) {
        teacherManagementService.deleteTeacher(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Teacher deleted successfully."));
    }

    /**
     * GET /api/v1/admin/teachers/{id}/analytics
     * Role: ADMIN
     */
    @GetMapping("/{id}/analytics")
    public ResponseEntity<com.tift.academic.dto.TeacherAnalyticsDto> getTeacherAnalytics(@PathVariable Integer id) {
        return ResponseEntity.ok(teacherManagementService.getTeacherAnalytics(id));
    }
}
