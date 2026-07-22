package com.tift.academic.service;

import com.tift.academic.dto.ChangePasswordDto;
import com.tift.academic.dto.StudentDashboardStatsDto;
import com.tift.academic.dto.StudentProfileDto;
import com.tift.academic.dto.StudentDto;
import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.StudentRepository;
import com.tift.attendance.entity.AttendanceRecordEntity;
import com.tift.attendance.repository.AttendanceRecordRepository;
import com.tift.auth.entity.User;
import com.tift.auth.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Month;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;


@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentService(StudentRepository studentRepository,
                          AttendanceRecordRepository attendanceRecordRepository,
                          UserRepository userRepository,
                          PasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.attendanceRecordRepository = attendanceRecordRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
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

    @Transactional(readOnly = true)
    public StudentDashboardStatsDto getDashboardStats(String username) {
        StudentEntity student = studentRepository.findByUsername(username)
                .orElseThrow(() -> new EntityNotFoundException("Student not found: " + username));

        LocalDate today = LocalDate.now();
        LocalDate monthStart = today.withDayOfMonth(1);
        List<AttendanceRecordEntity> monthRecords =
                attendanceRecordRepository.findByStudentIdAndDateBetween(student.getId(), monthStart, today);

        int attended = (int) monthRecords.stream().filter(r -> "PRESENT".equalsIgnoreCase(r.getStatus())).count();
        int absent = (int) monthRecords.stream().filter(r -> "ABSENT".equalsIgnoreCase(r.getStatus())).count();
        int totalDaysInMonth = today.lengthOfMonth();
        int upcoming = totalDaysInMonth - today.getDayOfMonth();

        // Calculate current streak: consecutive PRESENT days ending today
        List<AttendanceRecordEntity> recentRecords =
                attendanceRecordRepository.findByStudentIdAndDateBetween(student.getId(), today.minusDays(90), today);
        int streak = 0;
        for (LocalDate d = today; !d.isBefore(monthStart.minusDays(60)); d = d.minusDays(1)) {
            final LocalDate checkDate = d;
            boolean present = recentRecords.stream()
                    .anyMatch(r -> r.getDate().equals(checkDate) && "PRESENT".equalsIgnoreCase(r.getStatus()));
            if (present) {
                streak++;
            } else {
                break;
            }
        }

        return new StudentDashboardStatsDto(
                student.getName(),
                student.getClassName(),
                attended,
                streak,
                new StudentDashboardStatsDto.PieChartDto(attended, absent, upcoming)
        );
    }

    @Transactional(readOnly = true)
    public StudentProfileDto getStudentProfile(String username) {
        StudentEntity student = studentRepository.findByUsername(username)
                .orElseThrow(() -> new EntityNotFoundException("Student not found: " + username));

        LocalDate today = LocalDate.now();

        // Build last 5 months of attendance history
        List<StudentProfileDto.MonthlyAttendance> history = new ArrayList<>();
        for (int i = 4; i >= 0; i--) {
            YearMonth ym = YearMonth.from(today).minusMonths(i);
            LocalDate start = ym.atDay(1);
            LocalDate end = ym.atEndOfMonth().isAfter(today) ? today : ym.atEndOfMonth();
            List<AttendanceRecordEntity> records =
                    attendanceRecordRepository.findByStudentIdAndDateBetween(student.getId(), start, end);
            long presentCount = records.stream().filter(r -> "PRESENT".equalsIgnoreCase(r.getStatus())).count();
            double percentage = records.isEmpty() ? 0.0 : Math.round((presentCount * 100.0 / records.size()) * 10) / 10.0;
            String monthName = ym.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            history.add(new StudentProfileDto.MonthlyAttendance(monthName, percentage));
        }

        // Overall attendance percentage from available records
        LocalDate sixMonthsAgo = today.minusMonths(6);
        List<AttendanceRecordEntity> allRecords =
                attendanceRecordRepository.findByStudentIdAndDateBetween(student.getId(), sixMonthsAgo, today);
        long totalPresent = allRecords.stream().filter(r -> "PRESENT".equalsIgnoreCase(r.getStatus())).count();
        double overallPct = allRecords.isEmpty() ? 0.0 : Math.round((totalPresent * 100.0 / allRecords.size()) * 10) / 10.0;

        return new StudentProfileDto(
                student.getUsername(),
                student.getName(),
                student.getClassName(),
                student.getEmail(),
                overallPct,
                history
        );
    }

    @Transactional
    public void changePassword(String username, String currentPassword, String newPassword) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + username));

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new IllegalArgumentException("Invalid current password");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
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
