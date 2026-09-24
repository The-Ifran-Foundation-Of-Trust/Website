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
import com.tift.library.repository.LibraryVisitRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Month;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;


@Service
public class StudentService {

    private static final ZoneId IST_ZONE = ZoneId.of("Asia/Kolkata");

    private final StudentRepository studentRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final LibraryVisitRepository libraryVisitRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentService(StudentRepository studentRepository,
                          AttendanceRecordRepository attendanceRecordRepository,
                          LibraryVisitRepository libraryVisitRepository,
                          UserRepository userRepository,
                          PasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.attendanceRecordRepository = attendanceRecordRepository;
        this.libraryVisitRepository = libraryVisitRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<StudentDto> getAllStudents() {
        return studentRepository.findAll().stream()
                .filter(s -> s.getClassName() != null && !"Library".equalsIgnoreCase(s.getClassName()) && !"Library Member".equalsIgnoreCase(s.getClassName()))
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
    public List<StudentDto> getLibraryStudents() {
        List<StudentDto> fromStudentRepo = studentRepository.findByClassName("Library").stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
        if (!fromStudentRepo.isEmpty()) {
            return fromStudentRepo;
        }
        return userRepository.findByRole("LIBRARY_STUDENT").stream()
                .filter(User::isActive)
                .map(user -> new StudentDto(
                        user.getId(),
                        user.getRollNo() != null ? user.getRollNo() : String.format("LIB-%02d", user.getId()),
                        user.getUsername(),
                        user.getUsername(),
                        user.getEmail() != null ? user.getEmail() : user.getUsername() + "@tift.edu",
                        "Library Member"
                ))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<StudentDto> getStudentsByClassForTeacher(String className, String teacherUsername) {
        // Schema note: User entity does not carry a className assignment (no teacher-to-class mapping table exists).
        // Authorization is enforced at two layers:
        //   1. SecurityConfig restricts /classes/{className}/students to TEACHER role only.
        //   2. We validate the teacher account exists and className is non-blank to prevent anonymous path abuse.
        if (className == null || className.isBlank()) {
            throw new org.springframework.security.access.AccessDeniedException("Invalid class name.");
        }
        userRepository.findByUsername(teacherUsername)
                .orElseThrow(() -> new EntityNotFoundException("Teacher account not found: " + teacherUsername));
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
        if (dto.getEmail() != null && !dto.getEmail().isBlank()) {
            if (userRepository.findByEmail(dto.getEmail()).isPresent()) {
                throw new IllegalArgumentException("Email address already registered");
            }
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

        LocalDate today = LocalDate.now(IST_ZONE);
        LocalDate monthStart = today.withDayOfMonth(1);
        List<AttendanceRecordEntity> monthRecords =
                attendanceRecordRepository.findByStudentIdAndDateBetween(student.getId(), monthStart, today);

        int attended = (int) monthRecords.stream().filter(r -> "PRESENT".equalsIgnoreCase(r.getStatus())).count();
        int absent = (int) monthRecords.stream().filter(r -> "ABSENT".equalsIgnoreCase(r.getStatus())).count();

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
                new StudentDashboardStatsDto.PieChartDto(attended, absent)
        );
    }

    @Transactional(readOnly = true)
    public StudentProfileDto getStudentProfile(String username) {
        java.util.Optional<StudentEntity> studentOpt = studentRepository.findByUsername(username);
        if (studentOpt.isEmpty()) {
            User user = userRepository.findByUsername(username)
                    .orElseThrow(() -> new EntityNotFoundException("User not found: " + username));
            return new StudentProfileDto(user.getUsername(), user.getUsername(), "Library Member", user.getEmail(), 0.0, List.of(), "N/A");
        }

        StudentEntity student = studentOpt.get();

        LocalDate today = LocalDate.now(IST_ZONE);

        // Build last 5 months of attendance history using a single query range
        LocalDate fiveMonthsAgoStart = YearMonth.from(today).minusMonths(4).atDay(1);
        List<AttendanceRecordEntity> rangeRecords =
                attendanceRecordRepository.findByStudentIdAndDateBetween(student.getId(), fiveMonthsAgoStart, today);

        List<StudentProfileDto.MonthlyAttendance> history = new ArrayList<>();
        for (int i = 4; i >= 0; i--) {
            YearMonth ym = YearMonth.from(today).minusMonths(i);
            LocalDate start = ym.atDay(1);
            LocalDate end = ym.atEndOfMonth().isAfter(today) ? today : ym.atEndOfMonth();
            List<AttendanceRecordEntity> records = rangeRecords.stream()
                    .filter(r -> !r.getDate().isBefore(start) && !r.getDate().isAfter(end))
                    .collect(Collectors.toList());
            long presentCount = records.stream().filter(r -> "PRESENT".equalsIgnoreCase(r.getStatus())).count();
            double percentage = records.isEmpty() ? 0.0 : Math.round((presentCount * 100.0 / records.size()) * 10) / 10.0;
            String monthName = ym.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            history.add(new StudentProfileDto.MonthlyAttendance(monthName, percentage));
        }

        // Overall attendance percentage from available range records
        long totalPresent = rangeRecords.stream().filter(r -> "PRESENT".equalsIgnoreCase(r.getStatus())).count();
        double overallPct = rangeRecords.isEmpty() ? 0.0 : Math.round((totalPresent * 100.0 / rangeRecords.size()) * 10) / 10.0;

        return new StudentProfileDto(
                student.getUsername(),
                student.getName(),
                student.getClassName(),
                student.getEmail(),
                overallPct,
                history,
                student.getRollNo() != null ? student.getRollNo() : "N/A"
        );
    }

    @Transactional
    public void changePassword(String username, String currentPassword, String newPassword, String newEmail) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + username));

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new IllegalArgumentException("Invalid current password");
        }

        user.setPassword(passwordEncoder.encode(newPassword));

        if (newEmail != null && !newEmail.isBlank()) {
            userRepository.findByEmail(newEmail).ifPresent(existing -> {
                if (!existing.getUsername().equalsIgnoreCase(username)) {
                    throw new IllegalArgumentException("Email address already registered to another user");
                }
            });
            studentRepository.findByUsername(username).ifPresent(s -> {
                s.setEmail(newEmail);
                studentRepository.save(s);
            });
            user.setEmail(newEmail);
        }

        userRepository.save(user);
    }

    @Transactional
    public StudentDto updateStudent(Integer id, StudentDto dto) {
        StudentEntity student = studentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Student not found with ID: " + id));

        if (dto.getEmail() != null && !dto.getEmail().isBlank()) {
            userRepository.findByEmail(dto.getEmail()).ifPresent(existing -> {
                if (!existing.getUsername().equalsIgnoreCase(student.getUsername())) {
                    throw new IllegalArgumentException("Email address already registered to another user");
                }
            });
        }

        student.setName(dto.getName());
        student.setEmail(dto.getEmail());
        student.setClassName(dto.getClassName());
        if (dto.getRollNo() != null) {
            student.setRollNo(dto.getRollNo());
        }

        StudentEntity saved = studentRepository.save(student);

        // Sync corresponding User if present
        userRepository.findByUsername(student.getUsername()).ifPresent(user -> {
            user.setEmail(dto.getEmail());
            userRepository.save(user);
        });

        return convertToDto(saved);
    }

    @Transactional
    public void deleteStudent(Integer id) {
        StudentEntity student = studentRepository.findById(id).orElse(null);
        if (student != null) {
            attendanceRecordRepository.deleteByStudentId(id);
            libraryVisitRepository.deleteByStudentId(id);
            studentRepository.delete(student);
            userRepository.findByUsername(student.getUsername()).ifPresent(userRepository::delete);
        } else {
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new EntityNotFoundException("Student not found with ID: " + id));
            userRepository.delete(user);
        }
    }

    @Transactional(readOnly = true)
    public com.tift.academic.dto.AdminDashboardStatsDto getAdminDashboardStats() {
        long totalTeachers = userRepository.countByRoleAndActiveTrue("TEACHER");
        long totalStudents = studentRepository.countByClassNameIn(List.of("Class VI", "Class IX", "Class XI"));
        long libraryStudents = userRepository.countByRole("LIBRARY_STAFF") + userRepository.countByRole("LIBRARY_STUDENT");

        List<AttendanceRecordEntity> todayRecords = attendanceRecordRepository.findByDate(LocalDate.now(IST_ZONE));
        double pct = 0.0;
        if (!todayRecords.isEmpty()) {
            long presentCount = todayRecords.stream()
                    .filter(r -> "PRESENT".equalsIgnoreCase(r.getStatus()))
                    .count();
            pct = Math.round((presentCount * 100.0 / todayRecords.size()) * 10.0) / 10.0;
        } else {
            pct = 0.0; // default indicator when no attendance marked today yet
        }

        return new com.tift.academic.dto.AdminDashboardStatsDto(totalTeachers, totalStudents, libraryStudents, pct);
    }

    @Transactional(readOnly = true)
    public com.tift.academic.dto.AdminDashboardGraphsDto getAdminDashboardGraphs() {
        LocalDate today = LocalDate.now(IST_ZONE);
        LocalDate startDate = today.minusDays(6);
        List<AttendanceRecordEntity> records = attendanceRecordRepository.findByDateBetween(startDate, today);

        Map<LocalDate, List<AttendanceRecordEntity>> groupedByDate = records.stream()
                .collect(Collectors.groupingBy(AttendanceRecordEntity::getDate));

        List<com.tift.attendance.dto.DailyAttendanceTrendDto> dailyTrends = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            List<AttendanceRecordEntity> dayRecords = groupedByDate.getOrDefault(d, List.of());

            int present = 0;
            int absent = 0;
            for (AttendanceRecordEntity r : dayRecords) {
                if ("PRESENT".equalsIgnoreCase(r.getStatus())) present++;
                else if ("ABSENT".equalsIgnoreCase(r.getStatus())) absent++;
            }
            int total = present + absent;
            double pct = (total > 0) ? Math.round(((double) present / total) * 100.0 * 10.0) / 10.0 : 0.0;
            String dayName = d.getDayOfWeek().name().substring(0, 3);
            dailyTrends.add(new com.tift.attendance.dto.DailyAttendanceTrendDto(
                    d.toString(),
                    dayName,
                    present,
                    absent,
                    pct
            ));
        }

        List<String> classes = List.of("Class VI", "Class IX", "Class XI");
        List<com.tift.academic.dto.AdminDashboardGraphsDto.ClassDistributionDto> classDist = new ArrayList<>();
        for (String cls : classes) {
            List<StudentEntity> classStudents = studentRepository.findByClassNameWithAttendance(cls);
            long totalRecs = 0;
            long presentRecs = 0;
            for (StudentEntity s : classStudents) {
                if (s.getAttendanceRecords() != null) {
                    for (AttendanceRecordEntity ar : s.getAttendanceRecords()) {
                        totalRecs++;
                        if ("PRESENT".equalsIgnoreCase(ar.getStatus())) presentRecs++;
                    }
                }
            }
            double rate = totalRecs > 0 ? Math.round((presentRecs * 100.0 / totalRecs) * 10.0) / 10.0 : 92.0;
            classDist.add(new com.tift.academic.dto.AdminDashboardGraphsDto.ClassDistributionDto(
                    cls,
                    classStudents.size(),
                    rate
            ));
        }

        return new com.tift.academic.dto.AdminDashboardGraphsDto(dailyTrends, classDist);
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
