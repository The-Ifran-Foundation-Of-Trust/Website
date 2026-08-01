package com.tift.announcement;

import com.tift.announcement.repository.AnnouncementRepository;
import com.tift.announcement.service.AnnouncementPurgeScheduler;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
public class AnnouncementPurgeSchedulerTest {

    @Mock
    private AnnouncementRepository announcementRepository;

    @InjectMocks
    private AnnouncementPurgeScheduler purgeScheduler;

    @Test
    void purgeExpiredAnnouncements_ExecutesDelete() {
        purgeScheduler.purgeExpiredAnnouncements();
        verify(announcementRepository).deleteByExpiresAtBefore(any(LocalDateTime.class));
    }
}
