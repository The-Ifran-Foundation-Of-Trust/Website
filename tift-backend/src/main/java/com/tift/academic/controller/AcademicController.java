package com.tift.academic.controller;

import com.tift.academic.dto.StudentDto;
import com.tift.academic.entity.EnrollmentApplication;
import com.tift.academic.service.EnrollmentService;
import com.tift.academic.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class AcademicController {

    private final EnrollmentService enrollmentService;
    private final StudentService studentService;

    public AcademicController(EnrollmentService enrollmentService, StudentService studentService) {
        this.enrollmentService = enrollmentService;
        this.studentService = studentService;
    }

    @GetMapping("/teacher/applications")
    public ResponseEntity<List<EnrollmentApplication>> getApplications() {
        List<EnrollmentApplication> apps = enrollmentService.getAllApplications();
        return ResponseEntity.ok(apps);
    }

    @PostMapping("/teacher/applications/{id}/approve")
    public ResponseEntity<Void> approveApplication(@PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
        String rollNo = (body != null && body.containsKey("rollNo")) ? body.get("rollNo") : "ROLL-" + System.currentTimeMillis();
        enrollmentService.approveEnrollment(id, rollNo);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/teacher/applications/{id}/reject")
    public ResponseEntity<Void> rejectApplication(@PathVariable Long id) {
        enrollmentService.rejectApplication(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/students")
    public ResponseEntity<List<StudentDto>> getAllStudents() {
        List<StudentDto> students = studentService.getAllStudents();
        return ResponseEntity.ok(students);
    }

    @PostMapping("/students")
    public ResponseEntity<StudentDto> createStudent(@Valid @RequestBody StudentDto dto) {
        StudentDto created = studentService.createStudent(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/classes/{className}/students")
    public ResponseEntity<List<StudentDto>> getStudentsByClass(@PathVariable String className) {
        List<StudentDto> students = studentService.getStudentsByClass(className);
        return ResponseEntity.ok(students);
    }
}
