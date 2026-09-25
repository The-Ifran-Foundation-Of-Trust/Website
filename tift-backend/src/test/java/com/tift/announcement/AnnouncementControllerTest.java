package com.tift.announcement;

import com.tift.announcement.controller.AnnouncementController;
import com.tift.announcement.dto.AnnouncementDto;
import com.tift.announcement.service.AnnouncementService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
@DisplayName("AnnouncementController Security & Scoping Tests")
class AnnouncementControllerTest {

    private MockMvc mockMvc;

    @Mock
    private AnnouncementService announcementService;

    @InjectMocks
    private AnnouncementController announcementController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(announcementController).build();
    }

    @Test
    @DisplayName("Admin caller receives global visibility with effectiveRole = 'ADMIN'")
    void getAnnouncements_AdminUser_SetsAdminRole() throws Exception {
        UsernamePasswordAuthenticationToken adminAuth = new UsernamePasswordAuthenticationToken(
                "admin", "pass", List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));

        when(announcementService.getAnnouncementsForAudience(eq("ADMIN"), isNull()))
                .thenReturn(List.of());

        mockMvc.perform(get("/api/v1/announcements")
                        .principal(adminAuth))
                .andExpect(status().isOk());

        verify(announcementService).getAnnouncementsForAudience(eq("ADMIN"), isNull());
    }

    @Test
    @DisplayName("Non-admin caller attempting to pass role=ADMIN is stripped of admin privileges")
    void getAnnouncements_NonAdmin_SpoofingAdmin_IsStripped() throws Exception {
        UsernamePasswordAuthenticationToken studentAuth = new UsernamePasswordAuthenticationToken(
                "student1", "pass", List.of(new SimpleGrantedAuthority("ROLE_STUDENT")));

        when(announcementService.getAnnouncementsForAudience(isNull(), isNull()))
                .thenReturn(List.of());

        mockMvc.perform(get("/api/v1/announcements")
                        .param("role", "ADMIN")
                        .principal(studentAuth))
                .andExpect(status().isOk());

        // Verified that effectiveRole was stripped to null, NOT "ADMIN"
        verify(announcementService).getAnnouncementsForAudience(isNull(), isNull());
    }

    @Test
    @DisplayName("Teacher caller passing role=TEACHER correctly delegates role=TEACHER")
    void getAnnouncements_TeacherUser_AllowsTeacherRole() throws Exception {
        UsernamePasswordAuthenticationToken teacherAuth = new UsernamePasswordAuthenticationToken(
                "teacher1", "pass", List.of(new SimpleGrantedAuthority("ROLE_TEACHER")));

        when(announcementService.getAnnouncementsForAudience(eq("TEACHER"), isNull()))
                .thenReturn(List.of());

        mockMvc.perform(get("/api/v1/announcements")
                        .param("role", "TEACHER")
                        .principal(teacherAuth))
                .andExpect(status().isOk());

        verify(announcementService).getAnnouncementsForAudience(eq("TEACHER"), isNull());
    }
}
