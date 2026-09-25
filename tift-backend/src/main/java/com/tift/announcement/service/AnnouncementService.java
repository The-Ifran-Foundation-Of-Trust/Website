package com.tift.announcement.service;

import com.tift.announcement.dto.AnnouncementDto;
import com.tift.announcement.entity.Announcement;
import com.tift.announcement.repository.AnnouncementRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;
    private final com.tift.auth.service.MassEmailSlowQueueService massEmailSlowQueueService;

    private static final java.time.ZoneId IST_ZONE = java.time.ZoneId.of("Asia/Kolkata");

    public AnnouncementService(AnnouncementRepository announcementRepository,
                               @org.springframework.beans.factory.annotation.Autowired(required = false) com.tift.auth.service.MassEmailSlowQueueService massEmailSlowQueueService) {
        this.announcementRepository = announcementRepository;
        this.massEmailSlowQueueService = massEmailSlowQueueService;
    }

    @Transactional(readOnly = true)
    public List<AnnouncementDto> getLatestAnnouncements() {
        return getAnnouncementsForAudience(null, null);
    }

    @Transactional(readOnly = true)
    public List<AnnouncementDto> getAnnouncementsForAudience(String role, String className) {
        LocalDateTime now = LocalDateTime.now(IST_ZONE);
        boolean isAdmin = "ADMIN".equalsIgnoreCase(role);
        return announcementRepository.findActiveAnnouncements(now).stream()
                .filter(a -> {
                    if (isAdmin) return true;
                    String aud = a.getTargetAudience();
                    if (aud == null || aud.isBlank() || "ALL".equalsIgnoreCase(aud)) return true;
                    if (role != null) {
                        if (aud.equalsIgnoreCase(role) || aud.equalsIgnoreCase(role + "S")) return true;
                        if (("LIBRARY".equalsIgnoreCase(role) || "LIBRARY_STUDENT".equalsIgnoreCase(role)) &&
                            ("LIBRARY".equalsIgnoreCase(aud) || "LIBRARY_STUDENT".equalsIgnoreCase(aud))) return true;
                    }
                    if (className != null && aud.equalsIgnoreCase(className)) return true;
                    return false;
                })
                .limit(isAdmin ? 50 : 10)
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public AnnouncementDto broadcast(String title, String content) {
        return broadcast(title, content, null, "ALL");
    }

    @Transactional
    public AnnouncementDto broadcast(String title, String content, Integer expiryHours) {
        return broadcast(title, content, expiryHours, "ALL");
    }

    @Transactional
    public AnnouncementDto broadcast(String title, String content, Integer expiryHours, String targetAudience) {
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Announcement title must not be blank.");
        }
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Announcement content must not be blank.");
        }

        Announcement announcement = new Announcement(title, content);
        if (expiryHours != null && expiryHours > 0) {
            announcement.setExpiresAt(LocalDateTime.now(IST_ZONE).plusHours(expiryHours));
        }
        announcement.setTargetAudience(targetAudience != null && !targetAudience.isBlank() ? targetAudience : "ALL");

        Announcement saved = announcementRepository.save(announcement);
        if (massEmailSlowQueueService != null) {
            massEmailSlowQueueService.sendMassAnnouncementEmailAsync(saved.getTitle(), saved.getContent(), saved.getTargetAudience());
        }
        return toDto(saved);
    }

    @Transactional
    public void deleteAnnouncement(Integer id) {
        announcementRepository.deleteById(id);
    }

    private AnnouncementDto toDto(Announcement a) {
        return new AnnouncementDto(a.getId(), a.getTitle(), a.getContent(), a.getCreatedAt(), a.getExpiresAt(), a.getTargetAudience());
    }
}
