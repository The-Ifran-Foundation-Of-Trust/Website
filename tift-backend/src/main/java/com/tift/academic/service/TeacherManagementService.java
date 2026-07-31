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
                .map(u -> new TeacherDto(u.getId(), u.getUsername(), u.getUsername(), u.getUsername() + "@tift.edu", u.getRole()))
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
        return new TeacherDto(user.getId(), user.getUsername(), user.getUsername(), user.getUsername() + "@tift.edu", user.getRole());
    }

    @Transactional
    public void deleteTeacher(Integer id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Teacher user not found with ID: " + id));
        userRepository.delete(user);
    }
}
