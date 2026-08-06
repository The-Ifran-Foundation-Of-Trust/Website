package com.tift.auth;

import com.tift.academic.dto.TeacherProfileDto;
import com.tift.academic.service.TeacherManagementService;
import com.tift.auth.dto.VerificationResponseDto;
import com.tift.auth.entity.RegistrationRequest;
import com.tift.auth.repository.RegistrationRequestRepository;
import com.tift.auth.service.AdminVerificationService;
import com.tift.auth.service.TeacherVerificationService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class TeacherVerificationServiceTest {

    @Mock
    private RegistrationRequestRepository registrationRequestRepository;

    @Mock
    private TeacherManagementService teacherManagementService;

    @Mock
    private AdminVerificationService adminVerificationService;

    @InjectMocks
    private TeacherVerificationService teacherVerificationService;

    @Test
    void getTeacherVerifications_FiltersByTeacherClasses() {
        TeacherProfileDto profile = new TeacherProfileDto(1, "Teacher 1", "t1", "t1@tift.edu", "TEACHER", List.of("10-A", "10-B"));
        when(teacherManagementService.getTeacherProfile("t1")).thenReturn(profile);

        RegistrationRequest req = new RegistrationRequest("Student 1", "s1", "s1@tift.edu", "pwd", "STUDENT", "10-A", "PENDING");
        req.setId(10);
        when(registrationRequestRepository.findByStatusAndRequestedClassIn("PENDING", List.of("10-A", "10-B"))).thenReturn(List.of(req));

        List<VerificationResponseDto> result = teacherVerificationService.getTeacherVerifications("t1");

        assertEquals(1, result.size());
        assertEquals("s1", result.get(0).getUsername());
        assertEquals("10-A", result.get(0).getRequestedClass());
    }

    @Test
    void acceptRequest_DelegatesToAdminService() {
        VerificationResponseDto expected = new VerificationResponseDto(10, "Student 1", "s1", "s1@tift.edu", "STUDENT", "10-A", "APPROVED");
        when(adminVerificationService.approveRequest(10)).thenReturn(expected);

        VerificationResponseDto result = teacherVerificationService.acceptRequest(10, "t1");

        assertEquals("APPROVED", result.getStatus());
        verify(adminVerificationService).approveRequest(10);
    }
}
