package com.tift.academic.service;

import com.tift.academic.entity.EnrollmentApplication;
import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.EnrollmentApplicationRepository;
import com.tift.academic.repository.StudentRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EnrollmentServiceTest {

    @Mock
    private EnrollmentApplicationRepository applicationRepository;

    @Mock
    private StudentRepository studentRepository;

    @InjectMocks
    private EnrollmentService enrollmentService;

    private EnrollmentApplication sampleApp;

    @BeforeEach
    void setUp() {
        sampleApp = new EnrollmentApplication();
        sampleApp.setId(101L);
        sampleApp.setUsername("test_student");
        sampleApp.setDescription("Requesting enrollment in Class X");
        sampleApp.setClassName("Class X");
        sampleApp.setDate(LocalDate.now());
        sampleApp.setStatus("pending");
    }

    @Test
    @DisplayName("getAllApplications - Returns list of all applications")
    void getAllApplications_ReturnsList() {
        when(applicationRepository.findAll()).thenReturn(List.of(sampleApp));

        List<EnrollmentApplication> result = enrollmentService.getAllApplications();

        assertEquals(1, result.size());
        assertEquals("test_student", result.get(0).getUsername());
        verify(applicationRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("approveEnrollment - Successfully accepts application and creates StudentEntity")
    void approveEnrollment_Success() {
        when(applicationRepository.findById(101L)).thenReturn(Optional.of(sampleApp));

        enrollmentService.approveEnrollment(101L, "ROLL-101");

        assertEquals("accepted", sampleApp.getStatus());
        verify(applicationRepository, times(1)).save(sampleApp);

        ArgumentCaptor<StudentEntity> studentCaptor = ArgumentCaptor.forClass(StudentEntity.class);
        verify(studentRepository, times(1)).save(studentCaptor.capture());

        StudentEntity savedStudent = studentCaptor.getValue();
        assertEquals("test_student", savedStudent.getUsername());
        assertEquals("Class X", savedStudent.getClassName());
        assertEquals("ROLL-101", savedStudent.getRollNo());
    }

    @Test
    @DisplayName("approveEnrollment - Throws EntityNotFoundException when application does not exist")
    void approveEnrollment_NotFound_ThrowsException() {
        when(applicationRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class, () -> enrollmentService.approveEnrollment(999L, "ROLL-999"));
        verify(studentRepository, never()).save(any());
    }

    @Test
    @DisplayName("rejectApplication - Successfully marks application as rejected")
    void rejectApplication_Success() {
        when(applicationRepository.findById(101L)).thenReturn(Optional.of(sampleApp));

        enrollmentService.rejectApplication(101L);

        assertEquals("rejected", sampleApp.getStatus());
        verify(applicationRepository, times(1)).save(sampleApp);
    }
}
