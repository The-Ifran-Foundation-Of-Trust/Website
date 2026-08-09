package com.tift.announcement.service;

import com.tift.announcement.repository.AnnouncementRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Component
public class AnnouncementPurgeScheduler {

    private static final Logger log = LoggerFactory.getLogger(AnnouncementPurgeScheduler.class);

    private final AnnouncementRepository announcementRepository;

    public AnnouncementPurgeScheduler(AnnouncementRepository announcementRepository) {
        this.announcementRepository = announcementRepository;
    }

    /**
     * Physical purge cron job running daily at 02:00 AM server time.
     * Physically deletes announcements whose expiresAt timestamp is in the past.
     */
    @Scheduled(cron = "${announcement.purge.cron:0 0 2 * * ?}")
    @Transactional
    public void purgeExpiredAnnouncements() {
        LocalDateTime now = LocalDateTime.now();
        log.info("Executing scheduled physical purge of expired announcements prior to: {}", now);
        try {
            announcementRepository.deleteByExpiresAtBefore(now);
            log.info("Successfully completed physical purge of expired announcements.");
        } catch (Exception e) {
            log.error("Failed to purge expired announcements: {}", e.getMessage(), e);
            throw e;
        }
    }
}
