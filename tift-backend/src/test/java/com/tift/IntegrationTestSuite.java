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

import static org.junit.jupiter.api.Assertions.*;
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
    private com.tift.auth.repository.OtpVerificationRepository otpVerificationRepository;

    @Autowired
    private com.tift.auth.repository.PasswordResetTokenRepository passwordResetTokenRepository;

    @Autowired
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Autowired
    private org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    /**
     * Deletes via cleanup.sql script.
     * Called both before AND after each test to ensure a clean slate regardless of prior failures.
     */
    void cleanDatabase() {
        try (java.sql.Connection conn = jdbcTemplate.getDataSource().getConnection()) {
            org.springframework.jdbc.datasource.init.ScriptUtils.executeSqlScript(
                    conn,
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
        com.tift.academic.entity.StudentEntity student = new com.tift.academic.entity.StudentEntity();
        student.setRollNo("01");
        student.setName("Student One");
        student.setUsername("student_1");
        student.setEmail("student_1@tift.edu");
        student.setClassName("10-A");
        studentRepository.save(student);

        mockMvc.perform(get("/api/v1/student/dashboard/stats"))
                .andExpect(status().isOk());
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
    void getStudentAttendanceCalendar_BasicSuccess() throws Exception {
        com.tift.academic.entity.StudentEntity student = new com.tift.academic.entity.StudentEntity();
        student.setName("Student 1");
        student.setUsername("student_1");
        student.setEmail("student1@tift.edu");
        student.setClassName("10-A");
        studentRepository.save(student);

        mockMvc.perform(get("/api/v1/student/attendance/calendar"))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("POST /api/v1/auth/register/library - Assigns LIBRARY_STUDENT role strictly")
    void registerLibrary_AssignsLibraryStudentRole() throws Exception {
        com.tift.auth.entity.OtpVerification otp = new com.tift.auth.entity.OtpVerification("libstudent1@tift.edu", "123456", LocalDate.now().plusDays(1).atStartOfDay());
        otp.setVerified(true);
        otpVerificationRepository.save(otp);

        Map<String, String> body = new HashMap<>();
        body.put("name", "Library Student Test");
        body.put("username", "libstudent1");
        body.put("email", "libstudent1@tift.edu");
        body.put("password", "password123");
        body.put("role", "LIBRARY_STAFF"); // Attempt role spoofing

        mockMvc.perform(post("/api/v1/auth/register/library")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        var req = registrationRequestRepository.findByUsername("libstudent1");
        org.junit.jupiter.api.Assertions.assertTrue(req.isPresent());
        org.junit.jupiter.api.Assertions.assertEquals("LIBRARY_STUDENT", req.get().getRole());
    }

    @Test
    @DisplayName("POST /api/v1/auth/register/student - Duplicate Email Returns Clean HTTP 400 JSON")
    void register_DuplicateEmail_ReturnsCleanHttp400Json() throws Exception {
        com.tift.auth.entity.User existingUser = new com.tift.auth.entity.User("existinguser", "password123", "STUDENT", "existing@tift.edu");
        userRepository.save(existingUser);

        com.tift.auth.entity.OtpVerification otp = new com.tift.auth.entity.OtpVerification("existing@tift.edu", "123456", LocalDate.now().plusDays(1).atStartOfDay());
        otp.setVerified(true);
        otpVerificationRepository.save(otp);

        Map<String, String> body = new HashMap<>();
        body.put("name", "New Student");
        body.put("username", "newstudent");
        body.put("email", "existing@tift.edu");
        body.put("password", "password123");
        body.put("requestedClass", "10-A");

        mockMvc.perform(post("/api/v1/auth/register/student")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errorCode").value("BAD_REQUEST"))
                .andExpect(jsonPath("$.message").value("Email address already registered"));
    }

    @Test
    @DisplayName("POST /api/v1/auth/request-otp & /verify-otp - Complete OTP Flow")
    void requestOtp_And_verifyOtp_CompleteFlow() throws Exception {
        Map<String, String> reqBody = Map.of("email", "otpuser@tift.edu");
        mockMvc.perform(post("/api/v1/auth/request-otp")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(reqBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        var otpOpt = otpVerificationRepository.findByEmail("otpuser@tift.edu");
        org.junit.jupiter.api.Assertions.assertTrue(otpOpt.isPresent());
        String code = otpOpt.get().getOtpCode();

        Map<String, String> verifyBody = Map.of("email", "otpuser@tift.edu", "otp", code);
        mockMvc.perform(post("/api/v1/auth/verify-otp")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(verifyBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        var verifiedOtp = otpVerificationRepository.findByEmailAndVerifiedTrue("otpuser@tift.edu");
        org.junit.jupiter.api.Assertions.assertTrue(verifiedOtp.isPresent());
    }

    @Test
    @DisplayName("POST /api/v1/auth/forgot-password & /reset-password - Complete Password Reset Flow")
    void forgotPassword_And_resetPassword_CompleteFlow() throws Exception {
        com.tift.auth.entity.User user = new com.tift.auth.entity.User("resetuser", "oldPassword123", "STUDENT", "resetuser@tift.edu");
        userRepository.save(user);

        Map<String, String> forgotBody = Map.of("email", "resetuser@tift.edu");
        mockMvc.perform(post("/api/v1/auth/forgot-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(forgotBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        var tokenOpt = passwordResetTokenRepository.findByEmail("resetuser@tift.edu");
        org.junit.jupiter.api.Assertions.assertTrue(tokenOpt.isPresent());
        String token = tokenOpt.get().getToken();

        Map<String, String> resetBody = Map.of("token", token, "newPassword", "newSecretPassword123");
        mockMvc.perform(post("/api/v1/auth/reset-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(resetBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("POST /api/v1/auth/forgot-password & verify-otp - Generates OTP and returns reset token")
    void forgotPasswordAndVerifyOtp_Flow_Success() throws Exception {
        com.tift.auth.entity.User user = new com.tift.auth.entity.User("fp_user", passwordEncoder.encode("OldPass123!"), "STUDENT", "fp_user@example.com");
        userRepository.save(user);

        // Step 1: Request forgot password OTP
        mockMvc.perform(post("/api/v1/auth/forgot-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"fp_user@example.com\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        // Retrieve generated OTP from DB
        com.tift.auth.entity.OtpVerification otp = otpVerificationRepository.findByEmail("fp_user@example.com")
                .orElseThrow();

        // Step 2: Verify OTP and receive reset token
        mockMvc.perform(post("/api/v1/auth/verify-otp")
                .contentType(MediaType.APPLICATION_JSON)
                .content(String.format("{\"email\":\"fp_user@example.com\",\"otp\":\"%s\"}", otp.getOtpCode())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.token").isString());
    }

    @Test
    @DisplayName("GET /api/v1/student/profile - Accessible by ROLE_LIBRARY_STUDENT")
    @org.springframework.security.test.context.support.WithMockUser(username = "lib_student_1", roles = {"LIBRARY_STUDENT"})
    void getStudentProfile_AccessibleByLibraryStudent() throws Exception {
        com.tift.auth.entity.User libUser = new com.tift.auth.entity.User("lib_student_1", passwordEncoder.encode("Pass123!"), "LIBRARY_STUDENT", "lib1@tift.edu");
        userRepository.save(libUser);

        mockMvc.perform(get("/api/v1/student/profile"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("lib_student_1"))
                .andExpect(jsonPath("$.class").value("Library Member"));
    }

    @Test
    @DisplayName("PUT /api/v1/auth/profile - Updates Authenticated Profile")
    @org.springframework.security.test.context.support.WithMockUser(username = "profile_user_1", roles = {"STUDENT"})
    void updateProfile_Success() throws Exception {
        com.tift.auth.entity.User user = new com.tift.auth.entity.User("profile_user_1", passwordEncoder.encode("Pass123!"), "STUDENT", "profile1@tift.edu");
        userRepository.save(user);

        com.tift.academic.entity.StudentEntity student = new com.tift.academic.entity.StudentEntity();
        student.setName("Original Name");
        student.setUsername("profile_user_1");
        student.setEmail("profile1@tift.edu");
        student.setClassName("Class IX");
        studentRepository.save(student);

        mockMvc.perform(put("/api/v1/auth/profile")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Updated Name\",\"email\":\"updated1@tift.edu\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        com.tift.auth.entity.User updatedUser = userRepository.findByUsername("profile_user_1").orElseThrow();
        assertEquals("updated1@tift.edu", updatedUser.getEmail());

        com.tift.academic.entity.StudentEntity updatedStudent = studentRepository.findByUsername("profile_user_1").orElseThrow();
        assertEquals("Updated Name", updatedStudent.getName());
        assertEquals("updated1@tift.edu", updatedStudent.getEmail());
    }

    @Test
    @DisplayName("POST /api/v1/teacher/class-off - Duplicate Declaration Returns Clean HTTP 400 JSON")
    @org.springframework.security.test.context.support.WithMockUser(username = "teacher1", roles = {"TEACHER"})
    void declareClassOff_DuplicateCheck_ReturnsCleanHttp400() throws Exception {
        Map<String, Object> body = Map.of(
                "className", "10-A",
                "cancellationDate", LocalDate.now().toString(),
                "reason", "Teacher unwell"
        );

        // First call - success
        mockMvc.perform(post("/api/v1/teacher/class-off")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        // Duplicate call - returns HTTP 400 with clean JSON ErrorResponse
        mockMvc.perform(post("/api/v1/teacher/class-off")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errorCode").value("BAD_REQUEST"))
                .andExpect(jsonPath("$.message").value("Class cancellation already declared for class 10-A on " + LocalDate.now()));
    }

    @Test
    @DisplayName("POST /api/v1/auth/login - Deactivated User Returns HTTP 401 Unauthorized")
    void login_DeactivatedUser_ReturnsHttp401() throws Exception {
        com.tift.auth.entity.User deactivated = new com.tift.auth.entity.User("deactivatedteacher", passwordEncoder.encode("password123"), "TEACHER", "deactivated@tift.edu");
        deactivated.setActive(false);
        userRepository.save(deactivated);

        Map<String, String> body = Map.of(
                "username", "deactivatedteacher",
                "password", "password123",
                "role", "TEACHER"
        );

        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("PUT /api/v1/auth/password/change - Authenticated User Changes Password")
    @org.springframework.security.test.context.support.WithMockUser(username = "student1", roles = {"STUDENT"})
    void changePassword_AuthenticatedUser_Success() throws Exception {
        com.tift.auth.entity.User user = new com.tift.auth.entity.User("student1", passwordEncoder.encode("password123"), "STUDENT", "student1@tift.edu");
        userRepository.save(user);

        Map<String, String> body = Map.of(
                "currentPassword", "password123",
                "newPassword", "brandNewSecret123"
        );

        mockMvc.perform(put("/api/v1/auth/password/change")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("POST /api/v1/students - Admin Creates Student & Duplicate Username Fails")
    @WithMockUser(roles = {"ADMIN"})
    void createStudent_AdminSuccess_And_DuplicateFails() throws Exception {
        com.tift.academic.dto.StudentDto dto = new com.tift.academic.dto.StudentDto(null, "R-99", "New Student", "newstudent99", "new99@tift.edu", "10-A");

        mockMvc.perform(post("/api/v1/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.username").value("newstudent99"));

        // Duplicate username attempt
        mockMvc.perform(post("/api/v1/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("POST /api/v1/classes/{className}/attendance - Batch Marking & Resubmission In-Place Update")
    @WithMockUser(username = "teacher1", roles = {"TEACHER"})
    void markAttendance_BatchAndResubmission_Success() throws Exception {
        com.tift.academic.entity.StudentEntity student = new com.tift.academic.entity.StudentEntity();
        student.setRollNo("01");
        student.setName("Student One");
        student.setUsername("student1");
        student.setEmail("s1@tift.edu");
        student.setClassName("10-A");
        student = studentRepository.save(student);

        Map<String, String> statusMap = Map.of(student.getId().toString(), "PRESENT");

        mockMvc.perform(post("/api/v1/classes/10-A/attendance")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(statusMap)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        // Resubmit with ABSENT to verify idempotent update
        Map<String, String> updateStatusMap = Map.of(student.getId().toString(), "ABSENT");

        mockMvc.perform(post("/api/v1/classes/10-A/attendance")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateStatusMap)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("GET /api/v1/teacher/dashboard/stats & /graph - Teacher Dashboard Analytics")
    @WithMockUser(username = "teacher1", roles = {"TEACHER"})
    void getTeacherDashboardStatsAndGraph_Success() throws Exception {
        mockMvc.perform(get("/api/v1/teacher/dashboard/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalPresent").exists())
                .andExpect(jsonPath("$.totalAbsent").exists());

        mockMvc.perform(get("/api/v1/teacher/dashboard/graph"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    @DisplayName("GET /api/v1/student/attendance/calendar - Monthly Calendar Breakdown")
    @WithMockUser(username = "student1", roles = {"STUDENT"})
    void getStudentAttendanceCalendar_Success() throws Exception {
        com.tift.academic.entity.StudentEntity student = new com.tift.academic.entity.StudentEntity();
        student.setRollNo("01");
        student.setName("Student One");
        student.setUsername("student1");
        student.setEmail("student1@tift.edu");
        student.setClassName("10-A");
        studentRepository.save(student);

        mockMvc.perform(get("/api/v1/student/attendance/calendar?period=month"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    @DisplayName("GET /api/v1/student/attendance/calendar - Explicit Year and Month Query Success")
    @WithMockUser(username = "student_oct", roles = {"STUDENT"})
    void getStudentAttendanceCalendar_ExplicitMonthAndYear_Success() throws Exception {
        com.tift.academic.entity.StudentEntity student = new com.tift.academic.entity.StudentEntity();
        student.setRollNo("08");
        student.setName("Student Oct");
        student.setUsername("student_oct");
        student.setEmail("student_oct@tift.edu");
        student.setClassName("Class VI");
        student = studentRepository.save(student);

        // Add a September record for this student
        com.tift.attendance.entity.AttendanceRecordEntity septRecord =
                new com.tift.attendance.entity.AttendanceRecordEntity(student, LocalDate.of(2026, 9, 25), "PRESENT", null);
        attendanceRecordRepository.save(septRecord);

        // Query October 2026 calendar
        mockMvc.perform(get("/api/v1/student/attendance/calendar?period=month&year=2026&month=10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(31))
                .andExpect(jsonPath("$[0].date").value("2026-10-01"))
                .andExpect(jsonPath("$[30].date").value("2026-10-31"))
                .andExpect(jsonPath("$[24].date").value("2026-10-25"))
                .andExpect(jsonPath("$[24].status").value("holiday"))
                .andExpect(jsonPath("$[30].status", "$[0].status").value("future"));
    }

    @Test
    @DisplayName("GET /api/v1/students/{id}/analytics - Deep Attendance Analytics")
    @WithMockUser(username = "teacher1", roles = {"TEACHER"})
    void getStudentAnalytics_Success() throws Exception {
        com.tift.academic.entity.StudentEntity student = new com.tift.academic.entity.StudentEntity();
        student.setRollNo("01");
        student.setName("Student One");
        student.setUsername("student1");
        student.setEmail("student1@tift.edu");
        student.setClassName("10-A");
        student = studentRepository.save(student);

        mockMvc.perform(get("/api/v1/students/" + student.getId() + "/analytics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.attendancePercentage").exists())
                .andExpect(jsonPath("$.currentStreak").exists());
    }

    @Test
    @DisplayName("GET /api/v1/student/dashboard/stats - Streak & Pie Chart Metrics")
    @WithMockUser(username = "student1", roles = {"STUDENT"})
    void getStudentDashboardStats_ExplicitMetrics_Success() throws Exception {
        com.tift.academic.entity.StudentEntity student = new com.tift.academic.entity.StudentEntity();
        student.setRollNo("01");
        student.setName("Student One");
        student.setUsername("student1");
        student.setEmail("student1@tift.edu");
        student.setClassName("10-A");
        studentRepository.save(student);

        mockMvc.perform(get("/api/v1/student/dashboard/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Student One"))
                .andExpect(jsonPath("$.class").value("10-A"))
                .andExpect(jsonPath("$.currentStreak").exists())
                .andExpect(jsonPath("$.pieChart.attended").exists())
                .andExpect(jsonPath("$.pieChart.absent").exists());
    }

    @Test
    @DisplayName("GET /api/v1/student/profile - 5-Month Attendance Percentage Breakdown")
    @WithMockUser(username = "student1", roles = {"STUDENT"})
    void getStudentProfile_FiveMonthHistory_Success() throws Exception {
        com.tift.academic.entity.StudentEntity student = new com.tift.academic.entity.StudentEntity();
        student.setRollNo("01");
        student.setName("Student One");
        student.setUsername("student1");
        student.setEmail("student1@tift.edu");
        student.setClassName("10-A");
        studentRepository.save(student);

        mockMvc.perform(get("/api/v1/student/profile"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("student1"))
                .andExpect(jsonPath("$.name").value("Student One"))
                .andExpect(jsonPath("$.email").value("student1@tift.edu"))
                .andExpect(jsonPath("$.attendancePercentage").exists())
                .andExpect(jsonPath("$.attendanceHistory").isArray())
                .andExpect(jsonPath("$.attendanceHistory.length()").value(5));
    }

    @Test
    @DisplayName("PUT /api/v1/students/{id} - Admin Updates Student & Duplicate Email Fails")
    @WithMockUser(roles = {"ADMIN"})
    void updateStudent_AdminSuccess_And_DuplicateEmailFails() throws Exception {
        com.tift.academic.entity.StudentEntity student1 = new com.tift.academic.entity.StudentEntity();
        student1.setRollNo("01");
        student1.setName("Student One");
        student1.setUsername("student1");
        student1.setEmail("student1@tift.edu");
        student1.setClassName("10-A");
        student1 = studentRepository.save(student1);

        com.tift.auth.entity.User user2 = new com.tift.auth.entity.User("user2", "pwd", "STUDENT", "taken@tift.edu");
        userRepository.save(user2);

        com.tift.academic.dto.StudentDto updateDto = new com.tift.academic.dto.StudentDto(student1.getId(), "01", "Updated Name", "student1", "student1_updated@tift.edu", "10-A");

        mockMvc.perform(put("/api/v1/students/" + student1.getId())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateDto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated Name"));

        // Duplicate email takeover attempt
        com.tift.academic.dto.StudentDto duplicateEmailDto = new com.tift.academic.dto.StudentDto(student1.getId(), "01", "Updated Name", "student1", "taken@tift.edu", "10-A");
        mockMvc.perform(put("/api/v1/students/" + student1.getId())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(duplicateEmailDto)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("DELETE /api/v1/students/{id} - Admin Deletes Student With Cascading Cleanup")
    @WithMockUser(roles = {"ADMIN"})
    void deleteStudent_AdminSuccess() throws Exception {
        com.tift.academic.entity.StudentEntity student = new com.tift.academic.entity.StudentEntity();
        student.setRollNo("02");
        student.setName("Student Two");
        student.setUsername("student2");
        student.setEmail("student2@tift.edu");
        student.setClassName("10-A");
        student = studentRepository.save(student);

        com.tift.auth.entity.User user = new com.tift.auth.entity.User("student2", "pwd", "STUDENT", "student2@tift.edu");
        userRepository.save(user);

        mockMvc.perform(delete("/api/v1/students/" + student.getId()))
                .andExpect(status().isOk());

        org.junit.jupiter.api.Assertions.assertFalse(studentRepository.findById(student.getId()).isPresent());
        org.junit.jupiter.api.Assertions.assertFalse(userRepository.findByUsername("student2").isPresent());
    }

    @Test
    @DisplayName("GET /api/v1/classes/{className}/students - Teacher Queries Class Roster & Blank Class Fails")
    @WithMockUser(username = "teacher1", roles = {"TEACHER"})
    void getStudentsByClass_TeacherSuccess_And_BlankClassFails() throws Exception {
        com.tift.auth.entity.User teacher = new com.tift.auth.entity.User("teacher1", "pwd", "TEACHER", "teacher1@tift.edu");
        userRepository.save(teacher);

        com.tift.academic.entity.StudentEntity student = new com.tift.academic.entity.StudentEntity();
        student.setRollNo("03");
        student.setName("Student Three");
        student.setUsername("student3");
        student.setEmail("student3@tift.edu");
        student.setClassName("10-A");
        studentRepository.save(student);

        mockMvc.perform(get("/api/v1/classes/10-A/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());

        mockMvc.perform(get("/api/v1/classes/%20/students"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("GET /api/v1/admin/dashboard/stats - Admin Access Success & Student Forbidden")
    @WithMockUser(roles = {"ADMIN"})
    void getAdminDashboardStats_AdminSuccess() throws Exception {
        mockMvc.perform(get("/api/v1/admin/dashboard/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTeachers").exists())
                .andExpect(jsonPath("$.totalStudents").exists());
    }

    @Test
    @DisplayName("GET /api/v1/admin/dashboard/stats - Student Forbidden")
    @WithMockUser(roles = {"STUDENT"})
    void getAdminDashboardStats_StudentForbidden() throws Exception {
        mockMvc.perform(get("/api/v1/admin/dashboard/stats"))
                .andExpect(status().isForbidden());
    }

    @Autowired
    private com.tift.common.security.JwtTokenProvider jwtTokenProvider;

    @Test
    @DisplayName("JWT Bearer Token Header Validation - Valid Token Authenticates User")
    void jwtBearerToken_HeaderValidation_Success() throws Exception {
        userRepository.save(new com.tift.auth.entity.User("jwtuser", "password123", "ADMIN", "jwtuser@tift.edu"));
        String token = jwtTokenProvider.generateToken("jwtuser", java.util.List.of("ADMIN"));

        mockMvc.perform(get("/api/v1/admin/dashboard/stats")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }
}

