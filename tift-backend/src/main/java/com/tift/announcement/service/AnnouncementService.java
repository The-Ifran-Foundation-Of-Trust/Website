package com.tift.announcement.service;

import com.tift.announcement.dto.AnnouncementDto;
import com.tift.announcement.entity.Announcement;
import com.tift.announcement.repository.AnnouncementRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;

    public AnnouncementService(AnnouncementRepository announcementRepository) {
        this.announcementRepository = announcementRepository;
    }

    @Transactional(readOnly = true)
    public List<AnnouncementDto> getLatestAnnouncements() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        return announcementRepository.findTop10ByOrderByCreatedAtDesc().stream()
                .filter(a -> a.getExpiresAt() == null || a.getExpiresAt().isAfter(now))
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public AnnouncementDto broadcast(String title, String content) {
        return broadcast(title, content, null);
    }

    @Transactional
    public AnnouncementDto broadcast(String title, String content, Integer expiryHours) {
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Announcement title must not be blank.");
        }
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Announcement content must not be blank.");
        }

        Announcement announcement = new Announcement(title, content);
        if (expiryHours != null && expiryHours > 0) {
            announcement.setExpiresAt(java.time.LocalDateTime.now().plusHours(expiryHours));
        }

        Announcement saved = announcementRepository.save(announcement);
        return toDto(saved);
    }

    @Transactional
    public void deleteAnnouncement(Integer id) {
        announcementRepository.deleteById(id);
    }

    private AnnouncementDto toDto(Announcement a) {
        return new AnnouncementDto(a.getId(), a.getTitle(), a.getContent(), a.getCreatedAt(), a.getExpiresAt());
    }
}
