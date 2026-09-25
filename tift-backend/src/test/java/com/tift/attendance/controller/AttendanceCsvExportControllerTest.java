package com.tift.attendance.controller;

import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.attendance.entity.AttendanceRecordEntity;
import com.tift.attendance.repository.AttendanceRecordRepository;
import com.tift.auth.entity.User;
import com.tift.auth.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.time.ZoneId;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("AttendanceCsvExportController MockMvc Integration Tests")
class AttendanceCsvExportControllerTest {

    private static final ZoneId IST_ZONE = ZoneId.of("Asia/Kolkata");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private AttendanceRecordRepository attendanceRecordRepository;

    @Autowired
    private UserRepository userRepository;

    private StudentEntity student;
    private User teacherAssigned;
    private User teacherUnassigned;

    @BeforeEach
    void setUp() {
        // Create teacher assigned to Class VI
        teacherAssigned = new User();
        teacherAssigned.setUsername("teacher_assigned");
        teacherAssigned.setPassword("hashed_pass");
        teacherAssigned.setRole("TEACHER");
        teacherAssigned.setEmail("teacher_assigned@tift.edu");
        teacherAssigned.setAssignedClasses("Class VI, Class IX");
        teacherAssigned.setActive(true);
        userRepository.save(teacherAssigned);

        // Create teacher NOT assigned to Class VI
        teacherUnassigned = new User();
        teacherUnassigned.setUsername("teacher_unassigned");
        teacherUnassigned.setPassword("hashed_pass");
        teacherUnassigned.setRole("TEACHER");
        teacherUnassigned.setEmail("teacher_unassigned@tift.edu");
        teacherUnassigned.setAssignedClasses("Class XI");
        teacherUnassigned.setActive(true);
        userRepository.save(teacherUnassigned);

        // Create student in Class VI
        student = new StudentEntity();
        student.setName("Aftab Khan");
        student.setUsername("aftab_csv_test");
        student.setEmail("aftab_csv@tift.edu");
        student.setClassName("Class VI");
        student.setRollNo("6-01");
        studentRepository.save(student);

        // Add today attendance record
        LocalDate today = LocalDate.now(IST_ZONE);
        attendanceRecordRepository.save(new AttendanceRecordEntity(student, today, "PRESENT", "On time"));
    }

    @AfterEach
    void tearDown() {
        attendanceRecordRepository.deleteAll();
        studentRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    @WithMockUser(username = "teacher_assigned", roles = {"TEACHER"})
    @DisplayName("GET /api/v1/attendance/export/class - Authorized Teacher gets 200 OK and CSV attachment")
    void exportClassCsv_AuthorizedTeacher_Success() throws Exception {
        mockMvc.perform(get("/api/v1/attendance/export/class")
                        .param("className", "Class VI")
                        .param("timeframe", "month"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_TYPE, "text/csv;charset=utf-8"))
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("attachment; filename=\"attendance_Class_VI_month_")))
                .andExpect(content().string(containsString("Roll No,Student Name,Class")))
                .andExpect(content().string(containsString("=\"6-01\",\"Aftab Khan\",\"Class VI\"")))
                .andExpect(content().string(containsString("Present")));
    }

    @Test
    @WithMockUser(username = "teacher_unassigned", roles = {"TEACHER"})
    @DisplayName("GET /api/v1/attendance/export/class - Unauthorized Teacher gets 403 Forbidden")
    void exportClassCsv_UnauthorizedTeacher_Forbidden() throws Exception {
        mockMvc.perform(get("/api/v1/attendance/export/class")
                        .param("className", "Class VI")
                        .param("timeframe", "month"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "aftab_csv_test", roles = {"STUDENT"})
    @DisplayName("GET /api/v1/attendance/export/class - Student role gets 403 Forbidden")
    void exportClassCsv_StudentRole_Forbidden() throws Exception {
        mockMvc.perform(get("/api/v1/attendance/export/class")
                        .param("className", "Class VI"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "teacher_assigned", roles = {"TEACHER"})
    @DisplayName("GET /api/v1/attendance/export/class?timeframe=week - Returns clamped week matrix and filename without _weekly_")
    void exportClassCsv_Weekly_Success() throws Exception {
        mockMvc.perform(get("/api/v1/attendance/export/class")
                        .param("className", "Class VI")
                        .param("timeframe", "week"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("attendance_Class_VI_Week")))
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, not(containsString("_weekly_"))))
                .andExpect(content().string(containsString("Roll No,Student Name,Class")));
    }

    @Test
    @WithMockUser(username = "aftab_csv_test", roles = {"STUDENT"})
    @DisplayName("GET /api/v1/attendance/export/student - Authenticated student gets 200 OK and vertical statement")
    void exportStudentCsv_Student_Success() throws Exception {
        mockMvc.perform(get("/api/v1/attendance/export/student")
                        .param("timeframe", "month"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_TYPE, "text/csv;charset=utf-8"))
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("attachment; filename=\"attendance_Aftab_Khan_month_")))
                .andExpect(content().string(containsString("Roll No,Student Name,Date,Day,Status")))
                .andExpect(content().string(containsString("=\"6-01\",\"Aftab Khan\"")))
                .andExpect(content().string(containsString("Present")));
    }

    @Test
    @WithMockUser(username = "admin_user", roles = {"ADMIN"})
    @DisplayName("GET /api/v1/attendance/export/student - Admin can export specific student via username param")
    void exportStudentCsv_Admin_Success() throws Exception {
        mockMvc.perform(get("/api/v1/attendance/export/student")
                        .param("username", "aftab_csv_test")
                        .param("timeframe", "week"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("attendance_Aftab_Khan_Week")))
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, not(containsString("_weekly_"))));
    }
}
