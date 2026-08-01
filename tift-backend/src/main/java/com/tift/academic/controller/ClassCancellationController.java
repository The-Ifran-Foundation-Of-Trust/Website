package com.tift.academic.controller;

import com.tift.academic.dto.ClassOffRequestDto;
import com.tift.academic.entity.ClassCancellation;
import com.tift.academic.service.ClassCancellationService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/teacher/class-off")
@PreAuthorize("hasRole('TEACHER')")
public class ClassCancellationController {

    private final ClassCancellationService classCancellationService;

    public ClassCancellationController(ClassCancellationService classCancellationService) {
        this.classCancellationService = classCancellationService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> declareClassOff(@Valid @RequestBody ClassOffRequestDto dto, Principal principal) {
        String teacherUsername = principal != null ? principal.getName() : "teacher";
        ClassCancellation cancellation = classCancellationService.declareClassOff(
                dto.getClassName(), dto.getCancellationDate(), dto.getReason(), teacherUsername
        );
        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Class off declared successfully.",
                "cancellation", cancellation
        ));
    }

    @GetMapping
    public ResponseEntity<List<ClassCancellation>> getClassOffs(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate targetDate = date != null ? date : LocalDate.now();
        List<ClassCancellation> cancellations = classCancellationService.getClassCancellationsByDate(targetDate);
        return ResponseEntity.ok(cancellations);
    }
}
