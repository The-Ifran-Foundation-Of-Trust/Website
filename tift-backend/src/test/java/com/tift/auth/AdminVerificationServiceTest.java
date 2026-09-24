package com.tift.auth;

import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.auth.dto.VerificationResponseDto;
import com.tift.auth.entity.RegistrationRequest;
import com.tift.auth.entity.User;
import com.tift.auth.repository.RegistrationRequestRepository;
import com.tift.auth.repository.UserRepository;
import com.tift.auth.service.AdminVerificationService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AdminVerificationServiceTest {

    @Mock
    private RegistrationRequestRepository registrationRequestRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private com.tift.auth.service.EmailService emailService;

    @InjectMocks
    private AdminVerificationService adminVerificationService;

    @Test
    void getPendingRequests_Success() {
        RegistrationRequest r = new RegistrationRequest("John", "john1", "john@tift.edu", "pwd", "TEACHER", "PENDING");
        r.setId(1);
        when(registrationRequestRepository.findByStatus("PENDING")).thenReturn(List.of(r));

        List<VerificationResponseDto> result = adminVerificationService.getPendingRequests();
        assertEquals(1, result.size());
        assertEquals("john1", result.get(0).getUsername());
    }

    @Test
    void approveRequest_CreatesUserAndStudentForStudentRole() {
        RegistrationRequest r = new RegistrationRequest("Rohan", "rohan1", "rohan@tift.edu", "hashedPwd", "STUDENT", "Class IX", "PENDING");
        r.setId(2);
        when(registrationRequestRepository.findById(2)).thenReturn(Optional.of(r));
        when(studentRepository.findByUsername("rohan1")).thenReturn(Optional.empty());
        when(studentRepository.countByClassName("Class IX")).thenReturn(0L);

        VerificationResponseDto result = adminVerificationService.approveRequest(2, "Class IX");

        assertNotNull(result);
        assertEquals("APPROVED", r.getStatus());
        verify(userRepository).save(any(User.class));
        verify(studentRepository).save(argThat((StudentEntity s) -> "9-1".equals(s.getRollNo()) && "Class IX".equals(s.getClassName())));
    }

    @Test
    void approveRequest_CreatesUserAndStudentForLibraryStudentRole() {
        RegistrationRequest r = new RegistrationRequest("Aarav", "aarav_lib", "aarav@tift.edu", "hashedPwd", "LIBRARY_STUDENT", "PENDING");
        r.setId(4);
        when(registrationRequestRepository.findById(4)).thenReturn(Optional.of(r));
        when(studentRepository.findByUsername("aarav_lib")).thenReturn(Optional.empty());
        when(studentRepository.countByClassName("Library")).thenReturn(0L);

        VerificationResponseDto result = adminVerificationService.approveRequest(4, null);

        assertNotNull(result);
        assertEquals("APPROVED", r.getStatus());
        verify(userRepository).save(any(User.class));
        verify(studentRepository).save(argThat((StudentEntity s) -> "LIB-01".equals(s.getRollNo()) && "Library".equals(s.getClassName())));
    }

    @Test
    void approveRequest_CreatesUserWithRollNoForTeacherRole() {
        RegistrationRequest r = new RegistrationRequest("Teacher One", "t1", "t1@tift.edu", "hashedPwd", "TEACHER", "PENDING");
        r.setId(5);
        when(registrationRequestRepository.findById(5)).thenReturn(Optional.of(r));
        when(userRepository.existsByRollNoAndActiveTrue("T-01")).thenReturn(false);

        VerificationResponseDto result = adminVerificationService.approveRequest(5, null);

        assertNotNull(result);
        assertEquals("APPROVED", r.getStatus());
        verify(userRepository).save(argThat((User u) -> "T-01".equals(u.getRollNo()) && "TEACHER".equals(u.getRole())));
    }

    @Test
    void approveRequest_TeacherRoll_AssignsT01WhenInactiveTeachersExist() {
        RegistrationRequest r = new RegistrationRequest("Teacher Two", "t2", "t2@tift.edu", "hashedPwd", "TEACHER", "PENDING");
        r.setId(6);
        when(registrationRequestRepository.findById(6)).thenReturn(Optional.of(r));
        // Inactive teachers had T-01 and T-02, but active checks return false for T-01
        when(userRepository.existsByRollNoAndActiveTrue("T-01")).thenReturn(false);

        VerificationResponseDto result = adminVerificationService.approveRequest(6, null);

        assertNotNull(result);
        assertEquals("APPROVED", r.getStatus());
        verify(userRepository).save(argThat((User u) -> "T-01".equals(u.getRollNo()) && "TEACHER".equals(u.getRole())));
    }

    @Test
    void approveRequest_CreatesUserAndStudentForClassVI() {
        RegistrationRequest r = new RegistrationRequest("Dev", "dev6", "dev@tift.edu", "pwd", "STUDENT", "Class VI", "PENDING");
        r.setId(6);
        when(registrationRequestRepository.findById(6)).thenReturn(Optional.of(r));
        when(studentRepository.findByUsername("dev6")).thenReturn(Optional.empty());
        when(studentRepository.countByClassName("Class VI")).thenReturn(0L);

        VerificationResponseDto result = adminVerificationService.approveRequest(6, "Class VI");
        assertNotNull(result);
        verify(studentRepository).save(argThat((StudentEntity s) -> "6-1".equals(s.getRollNo()) && "Class VI".equals(s.getClassName())));
    }

    @Test
    void approveRequest_CreatesUserAndStudentForClassXI() {
        RegistrationRequest r = new RegistrationRequest("Priya", "priya11", "priya@tift.edu", "pwd", "STUDENT", "Class XI", "PENDING");
        r.setId(7);
        when(registrationRequestRepository.findById(7)).thenReturn(Optional.of(r));
        when(studentRepository.findByUsername("priya11")).thenReturn(Optional.empty());
        when(studentRepository.countByClassName("Class XI")).thenReturn(0L);

        VerificationResponseDto result = adminVerificationService.approveRequest(7, "Class XI");
        assertNotNull(result);
        verify(studentRepository).save(argThat((StudentEntity s) -> "11-1".equals(s.getRollNo()) && "Class XI".equals(s.getClassName())));
    }

    @Test
    void approveRequest_StudentRollNoCollisionAvoidance_IncrementsRoll() {
        RegistrationRequest r = new RegistrationRequest("Sameer", "sameer9", "sameer@tift.edu", "pwd", "STUDENT", "Class IX", "PENDING");
        r.setId(8);
        when(registrationRequestRepository.findById(8)).thenReturn(Optional.of(r));
        when(studentRepository.findByUsername("sameer9")).thenReturn(Optional.empty());
        when(studentRepository.countByClassName("Class IX")).thenReturn(0L);
        when(studentRepository.existsByRollNo("9-1")).thenReturn(true);
        when(studentRepository.existsByRollNo("9-2")).thenReturn(false);

        VerificationResponseDto result = adminVerificationService.approveRequest(8, "Class IX");
        assertNotNull(result);
        verify(studentRepository).save(argThat((StudentEntity s) -> "9-2".equals(s.getRollNo())));
    }

    @Test
    void approveRequest_TeacherRollNoCollisionAvoidance_IncrementsRoll() {
        RegistrationRequest r = new RegistrationRequest("Teacher Two", "t2", "t2@tift.edu", "pwd", "TEACHER", "PENDING");
        r.setId(9);
        when(registrationRequestRepository.findById(9)).thenReturn(Optional.of(r));
        when(userRepository.existsByRollNoAndActiveTrue("T-01")).thenReturn(true);
        when(userRepository.existsByRollNoAndActiveTrue("T-02")).thenReturn(false);

        VerificationResponseDto result = adminVerificationService.approveRequest(9, null);
        assertNotNull(result);
        verify(userRepository).save(argThat((User u) -> "T-02".equals(u.getRollNo())));
    }

    @Test
    void approveRequest_TeacherRole_AssignsSpecifiedMultipleClasses() {
        RegistrationRequest r = new RegistrationRequest("Teacher Three", "t3", "t3@tift.edu", "hashedPwd", "TEACHER", "PENDING");
        r.setId(10);
        when(registrationRequestRepository.findById(10)).thenReturn(Optional.of(r));
        when(userRepository.existsByRollNoAndActiveTrue("T-01")).thenReturn(false);

        VerificationResponseDto result = adminVerificationService.approveRequest(10, null, java.util.List.of("Class VI", "Class XI"));

        assertNotNull(result);
        assertEquals("APPROVED", r.getStatus());
        verify(userRepository).save(argThat((User u) -> "Class VI, Class XI".equals(u.getAssignedClasses()) && "T-01".equals(u.getRollNo())));
    }

    @Test
    void rejectRequest_Success() {
        RegistrationRequest r = new RegistrationRequest("John", "john1", "john@tift.edu", "pwd", "TEACHER", "PENDING");
        r.setId(3);
        when(registrationRequestRepository.findById(3)).thenReturn(Optional.of(r));

        VerificationResponseDto result = adminVerificationService.rejectRequest(3);
        assertEquals("REJECTED", r.getStatus());
        verify(registrationRequestRepository).save(r);
    }
}
