package com.tift.announcement;

import com.tift.announcement.dto.AnnouncementDto;
import com.tift.announcement.entity.Announcement;
import com.tift.announcement.repository.AnnouncementRepository;
import com.tift.announcement.service.AnnouncementService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AnnouncementServiceTest {

    @Mock
    private AnnouncementRepository announcementRepository;

    @InjectMocks
    private AnnouncementService announcementService;

    private Announcement globalAnn;
    private Announcement teacherAnn;
    private Announcement libraryAnn;
    private Announcement classViAnn;

    @BeforeEach
    void setUp() {
        globalAnn = new Announcement();
        globalAnn.setId(1);
        globalAnn.setTitle("Global Notice");
        globalAnn.setContent("School will be closed tomorrow.");
        globalAnn.setTargetAudience("ALL");
        globalAnn.setCreatedAt(LocalDateTime.now());

        teacherAnn = new Announcement();
        teacherAnn.setId(2);
        teacherAnn.setTitle("Faculty Meeting");
        teacherAnn.setContent("Teachers meeting at 3 PM.");
        teacherAnn.setTargetAudience("TEACHER");
        teacherAnn.setCreatedAt(LocalDateTime.now());

        libraryAnn = new Announcement();
        libraryAnn.setId(3);
        libraryAnn.setTitle("Library New Books");
        libraryAnn.setContent("New science fiction arrivals.");
        libraryAnn.setTargetAudience("LIBRARY_STUDENT");
        libraryAnn.setCreatedAt(LocalDateTime.now());

        classViAnn = new Announcement();
        classViAnn.setId(4);
        classViAnn.setTitle("Class VI Homework");
        classViAnn.setContent("Math chapter 4 questions.");
        classViAnn.setTargetAudience("Class VI");
        classViAnn.setCreatedAt(LocalDateTime.now());
    }

    @Test
    @DisplayName("Admin role retrieves all targeted and global broadcasts without filtering")
    void getAnnouncementsForAudience_Admin_SeesAll() {
        when(announcementRepository.findActiveAnnouncements(any(LocalDateTime.class)))
                .thenReturn(List.of(globalAnn, teacherAnn, libraryAnn, classViAnn));

        List<AnnouncementDto> result = announcementService.getAnnouncementsForAudience("ADMIN", null);

        assertEquals(4, result.size());
    }

    @Test
    @DisplayName("Teacher role retrieves only TEACHER and ALL broadcasts")
    void getAnnouncementsForAudience_Teacher_Scoping() {
        when(announcementRepository.findActiveAnnouncements(any(LocalDateTime.class)))
                .thenReturn(List.of(globalAnn, teacherAnn, libraryAnn, classViAnn));

        List<AnnouncementDto> result = announcementService.getAnnouncementsForAudience("TEACHER", null);

        assertEquals(2, result.size());
        assertTrue(result.stream().anyMatch(a -> a.getTitle().equals("Global Notice")));
        assertTrue(result.stream().anyMatch(a -> a.getTitle().equals("Faculty Meeting")));
    }

    @Test
    @DisplayName("Class-specific student retrieves class and ALL broadcasts")
    void getAnnouncementsForAudience_StudentClass_Scoping() {
        when(announcementRepository.findActiveAnnouncements(any(LocalDateTime.class)))
                .thenReturn(List.of(globalAnn, teacherAnn, libraryAnn, classViAnn));

        List<AnnouncementDto> result = announcementService.getAnnouncementsForAudience("STUDENT", "Class VI");

        assertEquals(2, result.size());
        assertTrue(result.stream().anyMatch(a -> a.getTitle().equals("Global Notice")));
        assertTrue(result.stream().anyMatch(a -> a.getTitle().equals("Class VI Homework")));
    }

    @Test
    @DisplayName("Library role retrieves LIBRARY_STUDENT and ALL broadcasts")
    void getAnnouncementsForAudience_Library_Scoping() {
        when(announcementRepository.findActiveAnnouncements(any(LocalDateTime.class)))
                .thenReturn(List.of(globalAnn, teacherAnn, libraryAnn, classViAnn));

        List<AnnouncementDto> result = announcementService.getAnnouncementsForAudience("LIBRARY", null);

        assertEquals(2, result.size());
        assertTrue(result.stream().anyMatch(a -> a.getTitle().equals("Global Notice")));
        assertTrue(result.stream().anyMatch(a -> a.getTitle().equals("Library New Books")));
    }
}
