package com.tift;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tift.academic.entity.EnrollmentApplication;
import com.tift.academic.repository.EnrollmentApplicationRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class IntegrationTestSuite {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private com.tift.academic.repository.StudentRepository studentRepository;

    @Autowired
    private EnrollmentApplicationRepository applicationRepository;

    @org.junit.jupiter.api.AfterEach
    void tearDown() {
        studentRepository.deleteAll();
        applicationRepository.deleteAll();
    }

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
    @DisplayName("POST /api/v1/teacher/applications/{id}/approve - Teacher approves enrollment request without method-level @Transactional")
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
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("GET /api/v1/teacher/applications - Teacher gets applications list")
    @WithMockUser(username = "teacher_1", roles = {"TEACHER"})
    void getApplications_SuccessForTeacher() throws Exception {
        mockMvc.perform(get("/api/v1/teacher/applications"))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("GET /api/v1/students - Admin gets all students")
    @WithMockUser(username = "admin_1", roles = {"ADMIN"})
    void getStudents_SuccessForAdmin() throws Exception {
        mockMvc.perform(get("/api/v1/students"))
                .andExpect(status().isOk());
    }
}
