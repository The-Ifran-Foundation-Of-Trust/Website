package com.tift.announcement.controller;

import com.tift.announcement.dto.AnnouncementDto;
import com.tift.announcement.service.AnnouncementService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class AnnouncementController {

    private final AnnouncementService announcementService;

    public AnnouncementController(AnnouncementService announcementService) {
        this.announcementService = announcementService;
    }

    /**
     * GET /api/v1/announcements
     * Role: any authenticated user
     * Returns: List of latest 10 AnnouncementDto ordered newest first
     */
    @GetMapping("/announcements")
    public ResponseEntity<List<AnnouncementDto>> getAnnouncements() {
        return ResponseEntity.ok(announcementService.getLatestAnnouncements());
    }

    /**
     * POST /api/v1/admin/announcements
     * Role: ADMIN
     * Body: { "title": "...", "content": "..." }
     * Returns: 201 CREATED with the new AnnouncementDto
     */
    @PostMapping("/admin/announcements")
    public ResponseEntity<AnnouncementDto> broadcast(@RequestBody Map<String, String> body) {
        String title = body.get("title");
        String content = body.get("content");
        AnnouncementDto created = announcementService.broadcast(title, content);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
