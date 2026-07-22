package com.tift;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tift.academic.entity.EnrollmentApplication;
import com.tift.academic.repository.EnrollmentApplicationRepository;
import com.tift.academic.repository.StudentRepository;
import com.tift.announcement.repository.AnnouncementRepository;
import com.tift.attendance.repository.AttendanceRecordRepository;
import com.tift.auth.repository.RegistrationRequestRepository;
import com.tift.auth.repository.UserRepository;
import com.tift.library.repository.LibraryVisitRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:integrationtestdb;DB_CLOSE_DELAY=-1;MODE=PostgreSQL;NON_KEYWORDS=VALUE",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.datasource.hikari.maximum-pool-size=5",
        "spring.datasource.hikari.minimum-idle=1",
        "spring.threads.virtual.enabled=false",
        "jwt.secret=testSecretKeyWithEnoughEntropyToSatisfyJjwtRequirementsOf256BitsOrMoreSecurity"
})
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class IntegrationTestSuite {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private LibraryVisitRepository libraryVisitRepository;

    @Autowired
    private AttendanceRecordRepository attendanceRecordRepository;

    @Autowired
    private AnnouncementRepository announcementRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private EnrollmentApplicationRepository applicationRepository;

    @Autowired
    private RegistrationRequestRepository registrationRequestRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Deletes in reverse FK dependency order to avoid FK constraint violations.
     * libraryVisits → attendanceRecords → students → announcements → applications → registrationRequests → users
     * Called both before AND after each test to ensure a clean slate regardless of prior failures.
     */
    void cleanDatabase() {
        libraryVisitRepository.deleteAllInBatch();
        attendanceRecordRepository.deleteAllInBatch();
        announcementRepository.deleteAllInBatch();
        studentRepository.deleteAllInBatch();
        applicationRepository.deleteAllInBatch();
        registrationRequestRepository.deleteAllInBatch();
        userRepository.deleteAllInBatch();
    }

    @org.junit.jupiter.api.BeforeEach
    void setUp() {
        cleanDatabase();
    }

    @AfterEach
    void tearDown() {
        cleanDatabase();
    }

    // =====================================================================
    // Existing Tests (with added JSONPath assertions)
    // =====================================================================

    @Test
    @DisplayName("POST /api/v1/auth/login - Failure with Invalid Password")
    void login_Failure_InvalidPassword() throws Exception {
        Map<String, String> loginRequest = new HashMap<>();
        loginRequest.put("username", "test_teacher");
        loginRequest.put("password", "WrongPassword");
        loginRequest.put("role", "TEACHER");

        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("GET /api/v1/admin/verifications - Denied for unauthorized STUDENT role")
    @WithMockUser(username = "hacker_student", roles = {"STUDENT"})
    void getVerifications_ForbiddenForStudent() throws Exception {
        mockMvc.perform(get("/api/v1/admin/verifications"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("POST /api/v1/teacher/applications/{id}/approve - Teacher approves enrollment request")
    @WithMockUser(username = "teacher_1", roles = {"TEACHER"})
    void approveStudentApplication_Success() throws Exception {
        EnrollmentApplication app = new EnrollmentApplication();
        app.setUsername("seeded_student");
        app.setDescription("I want to join class VI for maths.");
        app.setClassName("Class VI");
        app.setDate(LocalDate.now());
        app.setStatus("pending");
        app = applicationRepository.save(app);

        Map<String, String> approvalData = new HashMap<>();
        approvalData.put("rollNo", "2026-VI-003");
        approvalData.put("class", "Class VI");

        mockMvc.perform(post("/api/v1/teacher/applications/" + app.getId() + "/approve")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(approvalData)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("GET /api/v1/teacher/applications - Teacher gets applications list (200 + array body)")
    @WithMockUser(username = "teacher_1", roles = {"TEACHER"})
    void getApplications_SuccessForTeacher() throws Exception {
        mockMvc.perform(get("/api/v1/teacher/applications"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    @DisplayName("GET /api/v1/students - Admin gets all students (200 + array body)")
    @WithMockUser(username = "admin_1", roles = {"ADMIN"})
    void getStudents_SuccessForAdmin() throws Exception {
        mockMvc.perform(get("/api/v1/students"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$").isArray());
    }

    // =====================================================================
    // New Tests — Task 3.11 (7 required)
    // =====================================================================

    @Test
    @DisplayName("[3.11-1] GET /api/v1/students - STUDENT role is forbidden (403)")
    @WithMockUser(username = "student_1", roles = {"STUDENT"})
    void getStudents_ForbiddenForStudent() throws Exception {
        mockMvc.perform(get("/api/v1/students"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("[3.11-2] GET /api/v1/announcements - Authenticated user gets announcements (200 + array)")
    @WithMockUser(username = "teacher_1", roles = {"TEACHER"})
    void getAnnouncements_SuccessForAuthenticatedUser() throws Exception {
        mockMvc.perform(get("/api/v1/announcements"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    @DisplayName("[3.11-3] POST /api/v1/admin/announcements - Admin broadcasts announcement (201 + title + id)")
    @WithMockUser(username = "admin_1", roles = {"ADMIN"})
    void broadcast_Announcement_SuccessForAdmin() throws Exception {
        Map<String, String> body = new HashMap<>();
        body.put("title", "Integration Test Announcement");
        body.put("content", "This is an announcement created during integration testing.");

        mockMvc.perform(post("/api/v1/admin/announcements")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.title").value("Integration Test Announcement"));
    }

    @Test
    @DisplayName("[3.11-4] POST /api/v1/admin/announcements - TEACHER role is forbidden (403)")
    @WithMockUser(username = "teacher_1", roles = {"TEACHER"})
    void broadcast_Announcement_ForbiddenForTeacher() throws Exception {
        Map<String, String> body = new HashMap<>();
        body.put("title", "Unauthorized Announcement");
        body.put("content", "Teacher should not be able to broadcast.");

        mockMvc.perform(post("/api/v1/admin/announcements")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("[3.11-5] GET /api/v1/library/attendance/check - STUDENT role is forbidden (403)")
    @WithMockUser(username = "student_1", roles = {"STUDENT"})
    void checkLibraryAttendance_ForbiddenForStudent() throws Exception {
        mockMvc.perform(get("/api/v1/library/attendance/check"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("[3.11-6] GET /api/v1/admin/verifications - Admin gets pending verifications (200 + array)")
    @WithMockUser(username = "admin_1", roles = {"ADMIN"})
    void getPendingVerifications_SuccessForAdmin() throws Exception {
        mockMvc.perform(get("/api/v1/admin/verifications"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    @DisplayName("[3.11-7] GET /api/v1/student/dashboard/stats - TEACHER role is forbidden (403)")
    @WithMockUser(username = "teacher_1", roles = {"TEACHER"})
    void getStudentDashboardStats_ForbiddenForTeacher() throws Exception {
        mockMvc.perform(get("/api/v1/student/dashboard/stats"))
                .andExpect(status().isForbidden());
    }
}
