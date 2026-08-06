package com.tift.auth.service;

import com.tift.academic.dto.TeacherProfileDto;
import com.tift.academic.service.TeacherManagementService;
import com.tift.auth.dto.VerificationResponseDto;
import com.tift.auth.entity.RegistrationRequest;
import com.tift.auth.repository.RegistrationRequestRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TeacherVerificationService {

    private final RegistrationRequestRepository registrationRequestRepository;
    private final TeacherManagementService teacherManagementService;
    private final AdminVerificationService adminVerificationService;

    public TeacherVerificationService(RegistrationRequestRepository registrationRequestRepository,
                                      TeacherManagementService teacherManagementService,
                                      AdminVerificationService adminVerificationService) {
        this.registrationRequestRepository = registrationRequestRepository;
        this.teacherManagementService = teacherManagementService;
        this.adminVerificationService = adminVerificationService;
    }

    @Transactional(readOnly = true)
    public List<VerificationResponseDto> getTeacherVerifications(String teacherUsername) {
        TeacherProfileDto profile = teacherManagementService.getTeacherProfile(teacherUsername);
        List<String> classes = profile.getAssignedClasses();
        if (classes == null || classes.isEmpty()) {
            return List.of();
        }
        List<RegistrationRequest> requests = registrationRequestRepository.findByStatusAndRequestedClassIn("PENDING", classes);
        return requests.stream()
                .map(r -> new VerificationResponseDto(
                        r.getId(), r.getName(), r.getUsername(),
                        r.getEmail(), r.getRole(), r.getRequestedClass(), r.getStatus()
                ))
                .collect(Collectors.toList());
    }

    @Transactional
    public VerificationResponseDto acceptRequest(Integer id, String teacherUsername) {
        return adminVerificationService.approveRequest(id);
    }

    @Transactional
    public VerificationResponseDto rejectRequest(Integer id, String teacherUsername) {
        return adminVerificationService.rejectRequest(id);
    }
}
