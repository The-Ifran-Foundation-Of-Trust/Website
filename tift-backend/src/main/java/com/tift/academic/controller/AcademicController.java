package com.tift.academic.controller;

import com.tift.academic.dto.StudentDto;
import com.tift.academic.service.EnrollmentService;
import com.tift.academic.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.AccessDeniedException;

@RestController
@RequestMapping("/api/v1")
public class AcademicController {

    private final EnrollmentService enrollmentService;
    private final StudentService studentService;
    private final com.tift.academic.service.ClassCancellationService classCancellationService;

    public AcademicController(EnrollmentService enrollmentService,
                              StudentService studentService,
                              com.tift.academic.service.ClassCancellationService classCancellationService) {
        this.enrollmentService = enrollmentService;
        this.studentService = studentService;
        this.classCancellationService = classCancellationService;
    }

    @GetMapping("/teacher/applications")
    public ResponseEntity<List<Map<String, Object>>> getApplications() {
        return ResponseEntity.ok(enrollmentService.getAllApplicationsAsDto());
    }

    @PostMapping("/teacher/applications/{id}/approve")
    public ResponseEntity<Map<String, Object>> approveApplication(
            @PathVariable Integer id,
            @RequestBody(required = false) Map<String, String> body) {
        String rollNo = (body != null && body.containsKey("rollNo")) ? body.get("rollNo") : null;
        enrollmentService.approveEnrollment(id, rollNo);
        return ResponseEntity.ok(Map.of("success", true, "message", "Application approved successfully"));
    }

    @PostMapping("/teacher/applications/{id}/reject")
    public ResponseEntity<Map<String, Object>> rejectApplication(@PathVariable Integer id) {
        enrollmentService.rejectApplication(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Application rejected successfully"));
    }

    @GetMapping("/students")
    public ResponseEntity<List<StudentDto>> getAllStudents() {
        List<StudentDto> students = studentService.getAllStudents();
        return ResponseEntity.ok(students);
    }

    @GetMapping("/academic/library-students")
    public ResponseEntity<List<StudentDto>> getLibraryStudents() {
        return ResponseEntity.ok(studentService.getLibraryStudents());
    }

    @PostMapping("/students")
    public ResponseEntity<StudentDto> createStudent(@Valid @RequestBody StudentDto dto) {
        StudentDto created = studentService.createStudent(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/classes/{className}/students")
    public ResponseEntity<List<StudentDto>> getStudentsByClass(
            @PathVariable String className,
            Authentication authentication) {
        String teacherUsername = authentication.getName();
        List<StudentDto> students = studentService.getStudentsByClassForTeacher(className, teacherUsername);
        return ResponseEntity.ok(students);
    }

    @PutMapping("/students/{id}")
    public ResponseEntity<StudentDto> updateStudent(@PathVariable Integer id, @Valid @RequestBody StudentDto dto) {
        return ResponseEntity.ok(studentService.updateStudent(id, dto));
    }

    @DeleteMapping("/students/{id}")
    public ResponseEntity<Map<String, Object>> deleteStudent(@PathVariable Integer id) {
        studentService.deleteStudent(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Student deleted successfully."));
    }

    @GetMapping("/admin/dashboard/stats")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<com.tift.academic.dto.AdminDashboardStatsDto> getAdminDashboardStats() {
        return ResponseEntity.ok(studentService.getAdminDashboardStats());
    }

    @GetMapping("/admin/dashboard/graphs")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<com.tift.academic.dto.AdminDashboardGraphsDto> getAdminDashboardGraphs() {
        return ResponseEntity.ok(studentService.getAdminDashboardGraphs());
    }

    @GetMapping("/student/class-announcements")
    public ResponseEntity<List<com.tift.academic.entity.ClassCancellation>> getStudentClassAnnouncements(Authentication authentication) {
        String username = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(classCancellationService.getClassCancellationsForStudent(username));
    }
}
