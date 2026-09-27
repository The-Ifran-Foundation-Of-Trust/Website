package com.tift.auth;

import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.auth.entity.User;
import com.tift.auth.repository.UserRepository;
import com.tift.auth.service.EmailService;
import com.tift.auth.service.MassEmailSlowQueueService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class MassEmailSlowQueueServiceTest {

    @Mock
    private EmailService emailService;

    @Mock
    private UserRepository userRepository;

    @Mock
    private StudentRepository studentRepository;

    private MassEmailSlowQueueService massEmailService;

    @BeforeEach
    void setUp() {
        massEmailService = new MassEmailSlowQueueService(emailService, userRepository, studentRepository);
        massEmailService.setDelayIntervalMs(0L); // 0 delay for instant test execution
    }

    @Test
    @DisplayName("Mass announcement dispatch: Global 'ALL' audience emails all registered users")
    void sendMassAnnouncementEmailAsync_GlobalAudience_DispatchesAll() {
        User u1 = new User("admin1", "pass", "ADMIN", "admin@tift.edu");
        User u2 = new User("teach1", "pass", "TEACHER", "teacher@tift.edu");
        User u3 = new User("stud1", "pass", "STUDENT", "student@tift.edu");
        User uNoEmail = new User("noemail", "pass", "STUDENT", null);
        User uInactive = new User("inactive1", "pass", "STUDENT", "inactive@tift.edu");
        uInactive.setActive(false);

        when(userRepository.findAll()).thenReturn(List.of(u1, u2, u3, uNoEmail, uInactive));

        massEmailService.sendMassAnnouncementEmailAsync("Campus Reopen", "Campus will reopen on Monday.", "ALL");

        verify(emailService).sendGenericEmail(eq("admin@tift.edu"), eq("TIFT Announcement: Campus Reopen"), eq("Campus will reopen on Monday."));
        verify(emailService).sendGenericEmail(eq("teacher@tift.edu"), eq("TIFT Announcement: Campus Reopen"), eq("Campus will reopen on Monday."));
        verify(emailService).sendGenericEmail(eq("student@tift.edu"), eq("TIFT Announcement: Campus Reopen"), eq("Campus will reopen on Monday."));
        verify(emailService, never()).sendGenericEmail(eq(null), anyString(), anyString());
        verify(emailService, never()).sendGenericEmail(eq("inactive@tift.edu"), anyString(), anyString());
    }

    @Test
    @DisplayName("Mass announcement dispatch: Role-targeted audience filters users by role")
    void sendMassAnnouncementEmailAsync_RoleTargeted_DispatchesOnlyMatchingRole() {
        User u1 = new User("admin1", "pass", "ADMIN", "admin@tift.edu");
        User u2 = new User("teach1", "pass", "TEACHER", "teacher@tift.edu");
        User u3 = new User("stud1", "pass", "STUDENT", "student@tift.edu");

        when(userRepository.findAll()).thenReturn(List.of(u1, u2, u3));

        massEmailService.sendMassAnnouncementEmailAsync("Faculty Meeting", "Mandatory staff briefing.", "TEACHERS");

        verify(emailService).sendGenericEmail(eq("teacher@tift.edu"), eq("TIFT Announcement: Faculty Meeting"), eq("Mandatory staff briefing."));
        verify(emailService, never()).sendGenericEmail(eq("admin@tift.edu"), anyString(), anyString());
        verify(emailService, never()).sendGenericEmail(eq("student@tift.edu"), anyString(), anyString());
    }

    @Test
    @DisplayName("Mass announcement dispatch: Class-targeted audience queries student repository")
    void sendMassAnnouncementEmailAsync_ClassTargeted_DispatchesEnrolledStudents() {
        StudentEntity s1 = new StudentEntity();
        s1.setName("Alice");
        s1.setClassName("Class IX");
        s1.setRollNo("9-1");
        s1.setEmail("alice@tift.edu");

        StudentEntity s2 = new StudentEntity();
        s2.setName("Bob");
        s2.setClassName("Class IX");
        s2.setRollNo("9-2");
        s2.setEmail("bob@tift.edu");

        when(studentRepository.findByClassName("Class IX")).thenReturn(List.of(s1, s2));

        massEmailService.sendMassAnnouncementEmailAsync("Math Quiz", "Math quiz scheduled next week.", "Class IX");

        verify(emailService).sendGenericEmail(eq("alice@tift.edu"), eq("TIFT Announcement: Math Quiz"), eq("Math quiz scheduled next week."));
        verify(emailService).sendGenericEmail(eq("bob@tift.edu"), eq("TIFT Announcement: Math Quiz"), eq("Math quiz scheduled next week."));
        verify(userRepository, never()).findAll();
    }

    @Test
    @DisplayName("Class off dispatch: Queries enrolled students in cancelled class and dispatches notices")
    void sendClassOffNotificationAsync_DispatchesEnrolledStudents() {
        StudentEntity s1 = new StudentEntity();
        s1.setName("Charlie");
        s1.setClassName("Class VI");
        s1.setRollNo("6-1");
        s1.setEmail("charlie@tift.edu");

        StudentEntity s2 = new StudentEntity();
        s2.setName("Diana");
        s2.setClassName("Class VI");
        s2.setRollNo("6-2");
        s2.setEmail("diana@tift.edu");

        LocalDate cancelDate = LocalDate.of(2026, 9, 11);
        when(studentRepository.findByClassName("Class VI")).thenReturn(List.of(s1, s2));

        massEmailService.sendClassOffNotificationAsync("Class VI", cancelDate, "Heavy Rainfall");

        String expectedSubject = "Class Off Notice: Class VI (2026-09-11)";
        verify(emailService).sendGenericEmail(eq("charlie@tift.edu"), eq(expectedSubject), contains("Heavy Rainfall"));
        verify(emailService).sendGenericEmail(eq("diana@tift.edu"), eq(expectedSubject), contains("Heavy Rainfall"));
    }

    @Test
    @DisplayName("Mass announcement dispatch: Library audience dispatches to both User and Student library members")
    void sendMassAnnouncementEmailAsync_LibraryAudience_DispatchesLibraryMembers() {
        StudentEntity s1 = new StudentEntity();
        s1.setName("Rachit");
        s1.setClassName("Library");
        s1.setRollNo("LIB-05");
        s1.setEmail("rachitanand3.8.2011@gmail.com");

        User u1 = new User("testlib", "pass", "LIBRARY_STUDENT", "testlib@tift.edu");

        when(studentRepository.findAll()).thenReturn(List.of(s1));
        when(userRepository.findAll()).thenReturn(List.of(u1));

        massEmailService.sendMassAnnouncementEmailAsync("Library Books Arrived", "New stock in reference.", "LIBRARY");

        verify(emailService).sendGenericEmail(eq("rachitanand3.8.2011@gmail.com"), eq("TIFT Announcement: Library Books Arrived"), eq("New stock in reference."));
        verify(emailService).sendGenericEmail(eq("testlib@tift.edu"), eq("TIFT Announcement: Library Books Arrived"), eq("New stock in reference."));
    }

    @Test
    @DisplayName("Mass announcement dispatch: LIBRARY_STUDENT audience dispatches to library members")
    void sendMassAnnouncementEmailAsync_LibraryStudentAudience_DispatchesLibraryMembers() {
        StudentEntity s1 = new StudentEntity();
        s1.setName("Rachit");
        s1.setClassName("Library");
        s1.setRollNo("LIB-05");
        s1.setEmail("rachitanand3.8.2011@gmail.com");

        when(studentRepository.findAll()).thenReturn(List.of(s1));
        when(userRepository.findAll()).thenReturn(List.of());

        massEmailService.sendMassAnnouncementEmailAsync("Exam Study Hall", "Hall open 24/7.", "LIBRARY_STUDENT");

        verify(emailService).sendGenericEmail(eq("rachitanand3.8.2011@gmail.com"), eq("TIFT Announcement: Exam Study Hall"), eq("Hall open 24/7."));
    }
}
