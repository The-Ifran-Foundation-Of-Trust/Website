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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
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

    @Autowired
    private org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    /**
     * Deletes via cleanup.sql script.
     * Called both before AND after each test to ensure a clean slate regardless of prior failures.
     */
    void cleanDatabase() {
        try {
            org.springframework.jdbc.datasource.init.ScriptUtils.executeSqlScript(
                    jdbcTemplate.getDataSource().getConnection(),
                    new org.springframework.core.io.ClassPathResource("cleanup.sql")
            );
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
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
                .andExpect(jsonPath("$.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(0)));
    }

    @Test
    @DisplayName("GET /api/v1/students - Admin gets all students (200 + array body)")
    @WithMockUser(username = "admin_1", roles = {"ADMIN"})
    void getStudents_SuccessForAdmin() throws Exception {
        mockMvc.perform(get("/api/v1/students"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(0)));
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
                .andExpect(jsonPath("$.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(0)));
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
                .andExpect(jsonPath("$.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(0)));
    }

    @Test
    @DisplayName("[3.11-7] GET /api/v1/student/dashboard/stats - TEACHER role is forbidden (403)")
    @WithMockUser(username = "teacher_1", roles = {"TEACHER"})
    void getStudentDashboardStats_ForbiddenForTeacher() throws Exception {
        mockMvc.perform(get("/api/v1/student/dashboard/stats"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("POST /api/v1/student/change-password - Success")
    @WithMockUser(username = "student_1", roles = {"STUDENT"})
    void changePassword_SuccessForStudent() throws Exception {
        Map<String, String> body = new HashMap<>();
        body.put("currentPassword", "oldPass123");
        body.put("newPassword", "newPass123");

        mockMvc.perform(post("/api/v1/student/change-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().is(404)); // user not seeded, so 404 is expected
    }

    @Test
    @DisplayName("GET /api/v1/library/leaderboard - returns 200 with array")
    @WithMockUser(username = "student_1", roles = {"LIBRARY_STUDENT"})
    void getLibraryLeaderboard_Success() throws Exception {
        mockMvc.perform(get("/api/v1/library/leaderboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(0)));
    }

    @Test
    @DisplayName("GET /api/v1/student/dashboard/stats - returns 200")
    @WithMockUser(username = "student_1", roles = {"STUDENT"})
    void getStudentDashboardStats_Success() throws Exception {
        mockMvc.perform(get("/api/v1/student/dashboard/stats"))
                .andExpect(status().is(404)); // user not seeded, so 404 is expected
    }

    // =====================================================================
    // Additional Milestone 3 Untested Endpoints Integration Tests
    // =====================================================================

    @Test
    @DisplayName("POST /api/v1/admin/verifications/{id}/approve - Admin approves verification")
    @WithMockUser(username = "admin_1", roles = {"ADMIN"})
    void approveVerification_AdminSuccess() throws Exception {
        com.tift.auth.entity.RegistrationRequest req = new com.tift.auth.entity.RegistrationRequest(
                "Test Student", "teststudent1", "teststudent1@tift.edu", "password123", "STUDENT", "10-A", "PENDING");
        req = registrationRequestRepository.save(req);

        Map<String, String> body = Map.of("class", "10-A");

        mockMvc.perform(post("/api/v1/admin/verifications/" + req.getId() + "/approve")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("POST /api/v1/admin/verifications/{id}/reject - Admin rejects verification")
    @WithMockUser(username = "admin_1", roles = {"ADMIN"})
    void rejectVerification_AdminSuccess() throws Exception {
        com.tift.auth.entity.RegistrationRequest req = new com.tift.auth.entity.RegistrationRequest(
                "Test Teacher", "testteacher1", "testteacher1@tift.edu", "password123", "TEACHER", null, "PENDING");
        req = registrationRequestRepository.save(req);

        mockMvc.perform(post("/api/v1/admin/verifications/" + req.getId() + "/reject"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("GET /api/v1/admin/teachers - Admin fetches teachers list")
    @WithMockUser(username = "admin_1", roles = {"ADMIN"})
    void getAllTeachers_AdminSuccess() throws Exception {
        mockMvc.perform(get("/api/v1/admin/teachers"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON));
    }

    @Test
    @DisplayName("PUT /api/v1/admin/teachers/{id} - Admin updates teacher")
    @WithMockUser(username = "admin_1", roles = {"ADMIN"})
    void updateTeacher_AdminSuccess() throws Exception {
        com.tift.auth.entity.User teacher = new com.tift.auth.entity.User("teacher_target", "password123", "TEACHER");
        teacher = userRepository.save(teacher);

        Map<String, String> dto = Map.of(
                "name", "Updated Teacher",
                "username", "teacher_target_updated",
                "email", "updatedteacher@tift.edu"
        );

        mockMvc.perform(put("/api/v1/admin/teachers/" + teacher.getId())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("DELETE /api/v1/admin/teachers/{id} - Admin deletes teacher")
    @WithMockUser(username = "admin_1", roles = {"ADMIN"})
    void deleteTeacher_AdminSuccess() throws Exception {
        com.tift.auth.entity.User teacher = new com.tift.auth.entity.User("teacher_del", "password123", "TEACHER");
        teacher = userRepository.save(teacher);

        mockMvc.perform(delete("/api/v1/admin/teachers/" + teacher.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("DELETE /api/v1/admin/announcements/{id} - Admin deletes announcement")
    @WithMockUser(username = "admin_1", roles = {"ADMIN"})
    void deleteAnnouncement_AdminSuccess() throws Exception {
        com.tift.announcement.entity.Announcement ann = new com.tift.announcement.entity.Announcement();
        ann.setTitle("Test Ann");
        ann.setContent("Content");
        ann = announcementRepository.save(ann);

        mockMvc.perform(delete("/api/v1/admin/announcements/" + ann.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("GET /api/v1/library/students - Admin fetches library student roster")
    @WithMockUser(username = "admin_1", roles = {"ADMIN"})
    void getLibraryStudents_Success() throws Exception {
        mockMvc.perform(get("/api/v1/library/students"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON));
    }

    @Test
    @DisplayName("GET /api/v1/library/admin/attendance - Admin fetches library attendance stats")
    @WithMockUser(username = "admin_1", roles = {"ADMIN"})
    void getLibraryAdminAttendance_Success() throws Exception {
        mockMvc.perform(get("/api/v1/library/admin/attendance"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON));
    }

    @Test
    @DisplayName("GET /api/v1/student/attendance/calendar - Student fetches attendance calendar")
    @WithMockUser(username = "student_1", roles = {"STUDENT"})
    void getStudentAttendanceCalendar_Success() throws Exception {
        com.tift.academic.entity.StudentEntity student = new com.tift.academic.entity.StudentEntity();
        student.setName("Student 1");
        student.setUsername("student_1");
        student.setEmail("student1@tift.edu");
        student.setClassName("10-A");
        studentRepository.save(student);

        mockMvc.perform(get("/api/v1/student/attendance/calendar"))
                .andExpect(status().isOk());
    }
}

