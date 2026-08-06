package com.tift.announcement.repository;

import com.tift.announcement.entity.Announcement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AnnouncementRepository extends JpaRepository<Announcement, Integer> {
    List<Announcement> findAllByOrderByCreatedAtDesc();
    List<Announcement> findTop10ByOrderByCreatedAtDesc();
    void deleteByExpiresAtBefore(java.time.LocalDateTime now);
}
