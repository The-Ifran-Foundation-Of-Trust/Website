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
    public ResponseEntity<List<AnnouncementDto>> getAnnouncements(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String className,
            org.springframework.security.core.Authentication authentication) {
        boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        String effectiveRole;
        if (isAdmin) {
            effectiveRole = "ADMIN";
        } else {
            if ("ADMIN".equalsIgnoreCase(role)) {
                effectiveRole = null;
            } else {
                effectiveRole = role;
            }
        }
        return ResponseEntity.ok(announcementService.getAnnouncementsForAudience(effectiveRole, className));
    }

    /**
     * POST /api/v1/admin/announcements
     * Role: ADMIN
     * Body: { "title": "...", "content": "...", "expiryHours": 24, "targetAudience": "ALL" }
     * Returns: 201 CREATED with the new AnnouncementDto
     */
    @PostMapping("/admin/announcements")
    public ResponseEntity<AnnouncementDto> broadcast(@RequestBody Map<String, Object> body) {
        String title = (String) body.get("title");
        String content = (String) body.get("content");
        Integer expiryHours = null;
        if (body.containsKey("expiryHours") && body.get("expiryHours") != null) {
            expiryHours = Integer.parseInt(body.get("expiryHours").toString());
        }
        String targetAudience = (String) body.get("targetAudience");

        AnnouncementDto created = announcementService.broadcast(title, content, expiryHours, targetAudience);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /**
     * DELETE /api/v1/admin/announcements/{id}
     * Role: ADMIN
     */
    @DeleteMapping("/admin/announcements/{id}")
    public ResponseEntity<Map<String, Object>> deleteAnnouncement(@PathVariable Integer id) {
        announcementService.deleteAnnouncement(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Announcement deleted successfully."));
    }
}
