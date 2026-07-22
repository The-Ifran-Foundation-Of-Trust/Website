package com.tift.academic.service;

import com.tift.academic.dto.StudentDto;
import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    @Transactional(readOnly = true)
    public List<StudentDto> getAllStudents() {
        return studentRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<StudentDto> getStudentsByClass(String className) {
        return studentRepository.findByClassName(className).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public StudentDto getAuthenticatedProfile(String username) {
        StudentEntity student = studentRepository.findByUsername(username)
                .orElseThrow(() -> new EntityNotFoundException("Student profile not found for username: " + username));
        return convertToDto(student);
    }

    @Transactional
    public StudentDto createStudent(StudentDto dto) {
        if (studentRepository.findByUsername(dto.getUsername()).isPresent()) {
            throw new IllegalArgumentException("Username already exists: " + dto.getUsername());
        }

        StudentEntity student = new StudentEntity();
        student.setRollNo(dto.getRollNo());
        student.setName(dto.getName());
        student.setUsername(dto.getUsername());
        student.setEmail(dto.getEmail());
        student.setClassName(dto.getClassName());

        StudentEntity saved = studentRepository.save(student);
        return convertToDto(saved);
    }

    private StudentDto convertToDto(StudentEntity entity) {
        return new StudentDto(
                entity.getId(),
                entity.getRollNo(),
                entity.getName(),
                entity.getUsername(),
                entity.getEmail(),
                entity.getClassName()
        );
    }
}
