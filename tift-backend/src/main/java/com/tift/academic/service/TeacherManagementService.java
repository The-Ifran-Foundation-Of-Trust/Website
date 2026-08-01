package com.tift.academic.service;

import com.tift.academic.dto.TeacherDto;
import com.tift.auth.entity.User;
import com.tift.auth.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TeacherManagementService {

    private final UserRepository userRepository;

    public TeacherManagementService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<TeacherDto> getAllTeachers() {
        return userRepository.findByRole("TEACHER").stream()
                .filter(User::isActive)
                .map(u -> new TeacherDto(u.getId(), u.getUsername(), u.getUsername(), u.getEmail() != null ? u.getEmail() : u.getUsername() + "@tift.edu", u.getRole()))
                .collect(Collectors.toList());
    }

    @Transactional
    public TeacherDto updateTeacher(Integer id, TeacherDto dto) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Teacher user not found with ID: " + id));

        if (dto.getUsername() != null && !dto.getUsername().isBlank()) {
            user.setUsername(dto.getUsername());
        }

        userRepository.save(user);
        return new TeacherDto(user.getId(), user.getUsername(), user.getUsername(), user.getEmail() != null ? user.getEmail() : user.getUsername() + "@tift.edu", user.getRole());
    }

    @Transactional
    public void deleteTeacher(Integer id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Teacher user not found with ID: " + id));
        user.setActive(false);
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public com.tift.academic.dto.TeacherProfileDto getTeacherProfile(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new EntityNotFoundException("Teacher user not found: " + username));
        String email = user.getEmail() != null ? user.getEmail() : user.getUsername() + "@tift.edu";
        List<String> assignedClasses = List.of("10-A", "10-B");
        return new com.tift.academic.dto.TeacherProfileDto(user.getId(), user.getUsername(), user.getUsername(), email, user.getRole(), assignedClasses);
    }
}
