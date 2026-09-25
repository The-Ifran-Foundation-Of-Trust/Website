package com.tift.attendance.service;

import com.tift.academic.entity.ClassCancellation;
import com.tift.academic.entity.StudentEntity;
import com.tift.academic.repository.ClassCancellationRepository;
import com.tift.academic.repository.StudentRepository;
import com.tift.attendance.dto.CalendarWeek;
import com.tift.attendance.dto.CsvExportPayload;
import com.tift.attendance.entity.AttendanceRecordEntity;
import com.tift.attendance.repository.AttendanceRecordRepository;
import com.tift.auth.entity.User;
import com.tift.auth.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AttendanceCsvExportService {

    public static final ZoneId IST_ZONE = ZoneId.of("Asia/Kolkata");
    public static final DateTimeFormatter MONTH_COL_FMT = DateTimeFormatter.ofPattern("dd-MM-yyyy", Locale.ENGLISH);
    public static final DateTimeFormatter WEEK_COL_FMT = DateTimeFormatter.ofPattern("dd-MM-yyyy (E)", Locale.ENGLISH);

    private final StudentRepository studentRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final UserRepository userRepository;
    private final ClassCancellationRepository classCancellationRepository;
    private final CalendarWeekService calendarWeekService;

    public AttendanceCsvExportService(
            StudentRepository studentRepository,
            AttendanceRecordRepository attendanceRecordRepository,
            UserRepository userRepository,
            ClassCancellationRepository classCancellationRepository,
            CalendarWeekService calendarWeekService) {
        this.studentRepository = studentRepository;
        this.attendanceRecordRepository = attendanceRecordRepository;
        this.userRepository = userRepository;
        this.classCancellationRepository = classCancellationRepository;
        this.calendarWeekService = calendarWeekService;
    }

    /**
     * Exports class attendance as a horizontal matrix CSV.
     * Enforces teacher class-assignment authorization.
     */
    @Transactional(readOnly = true)
    public CsvExportPayload exportClassCsv(
            String className,
            String timeframe,
            Integer year,
            Integer month,
            String teacherUsername,
            boolean isAdmin) {

        if (className == null || className.isBlank()) {
            throw new IllegalArgumentException("Class name must not be blank");
        }

        // Authorization validation for non-admin callers
        if (!isAdmin) {
            if (teacherUsername == null || teacherUsername.isBlank()) {
                throw new AccessDeniedException("Teacher username must be authenticated");
            }
            User teacherUser = userRepository.findByUsername(teacherUsername)
                    .orElseThrow(() -> new AccessDeniedException("Teacher not found: " + teacherUsername));

            Set<String> assignedClasses = parseAssignedClasses(teacherUser.getAssignedClasses());
            if (!assignedClasses.contains(className)) {
                throw new AccessDeniedException("Teacher is not authorized to export attendance for: " + className);
            }
        }

        LocalDate now = LocalDate.now(IST_ZONE);
        int targetYear = (year != null && year > 2000) ? year : now.getYear();
        int targetMonth = (month != null && month >= 1 && month <= 12) ? month : now.getMonthValue();
        String monthName = getMonthName(targetYear, targetMonth);

        List<LocalDate> targetDates;
        String filename;
        DateTimeFormatter dateColFmt;

        if ("week".equalsIgnoreCase(timeframe)) {
            List<CalendarWeek> weeks = calendarWeekService.getCalendarWeeksForMonth(targetYear, targetMonth);
            CalendarWeek activeWeek = calendarWeekService.findActiveWeek(weeks, now);
            targetDates = activeWeek.getDates();
            dateColFmt = WEEK_COL_FMT;
            filename = "attendance_" + sanitize(className) + "_Week" + activeWeek.getWeekNumber() + "_" + monthName + ".csv";
        } else {
            LocalDate monthStart = LocalDate.of(targetYear, targetMonth, 1);
            LocalDate monthEnd = monthStart.withDayOfMonth(monthStart.lengthOfMonth());
            targetDates = new ArrayList<>();
            LocalDate cur = monthStart;
            while (!cur.isAfter(monthEnd)) {
                targetDates.add(cur);
                cur = cur.plusDays(1);
            }
            dateColFmt = MONTH_COL_FMT;
            filename = "attendance_" + sanitize(className) + "_month_" + monthName + ".csv";
        }

        // Fetch students ordered by Roll Number
        List<StudentEntity> students = studentRepository.findByClassNameOrderByRollNoAsc(className);

        // Defensive empty roster guard
        if (students.isEmpty() || targetDates.isEmpty()) {
            StringBuilder emptySb = new StringBuilder();
            emptySb.append("Roll No,Student Name,Class");
            for (LocalDate d : targetDates) {
                emptySb.append(",").append(d.format(dateColFmt));
            }
            emptySb.append("\n");
            return new CsvExportPayload(filename, emptySb.toString().getBytes(StandardCharsets.UTF_8));
        }

        // Bulk fetch cancellations for date range
        LocalDate rangeStart = targetDates.get(0);
        LocalDate rangeEnd = targetDates.get(targetDates.size() - 1);
        List<ClassCancellation> cancellations = classCancellationRepository.findByClassNameAndCancellationDateBetween(className, rangeStart, rangeEnd);
        Set<LocalDate> cancelledDates = cancellations.stream()
                .map(ClassCancellation::getCancellationDate)
                .collect(Collectors.toSet());

        // Bulk fetch attendance records for all students in date range (O(1) database trip)
        List<Integer> studentIds = students.stream().map(StudentEntity::getId).toList();
        List<AttendanceRecordEntity> records = attendanceRecordRepository.findByStudentIdInAndDateBetween(studentIds, rangeStart, rangeEnd);

        Map<Integer, Map<LocalDate, String>> studentStatusByDate = new HashMap<>();
        for (AttendanceRecordEntity record : records) {
            if (record.getStudent() != null) {
                studentStatusByDate
                        .computeIfAbsent(record.getStudent().getId(), k -> new HashMap<>())
                        .put(record.getDate(), record.getStatus().toUpperCase());
            }
        }

        // Build CSV matrix
        StringBuilder sb = new StringBuilder();
        sb.append("Roll No,Student Name,Class");
        for (LocalDate d : targetDates) {
            sb.append(",").append(d.format(dateColFmt));
        }
        sb.append("\n");

        for (StudentEntity student : students) {
            sb.append(formatRollNoForCsv(student.getRollNo())).append(",");
            sb.append(escapeCsv(student.getName())).append(",");
            sb.append(escapeCsv(className));

            Map<LocalDate, String> dateStatusMap = studentStatusByDate.getOrDefault(student.getId(), Collections.emptyMap());

            for (LocalDate d : targetDates) {
                String statusLabel = resolveStatusLabel(d, now, dateStatusMap.get(d), cancelledDates.contains(d));
                sb.append(",").append(statusLabel);
            }
            sb.append("\n");
        }

        return new CsvExportPayload(filename, sb.toString().getBytes(StandardCharsets.UTF_8));
    }

    /**
     * Exports authenticated student attendance as a vertical daily statement CSV.
     */
    @Transactional(readOnly = true)
    public CsvExportPayload exportStudentCsv(String username, String timeframe, Integer year, Integer month) {
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("Username must not be blank");
        }

        StudentEntity student = studentRepository.findByUsername(username)
                .orElseThrow(() -> new EntityNotFoundException("Student not found for username: " + username));

        LocalDate now = LocalDate.now(IST_ZONE);
        int targetYear = (year != null && year > 2000) ? year : now.getYear();
        int targetMonth = (month != null && month >= 1 && month <= 12) ? month : now.getMonthValue();
        String monthName = getMonthName(targetYear, targetMonth);

        List<LocalDate> targetDates;
        String filename;

        if ("week".equalsIgnoreCase(timeframe)) {
            List<CalendarWeek> weeks = calendarWeekService.getCalendarWeeksForMonth(targetYear, targetMonth);
            CalendarWeek activeWeek = calendarWeekService.findActiveWeek(weeks, now);
            targetDates = activeWeek.getDates();
            filename = "attendance_" + sanitize(student.getName()) + "_Week" + activeWeek.getWeekNumber() + "_" + monthName + ".csv";
        } else {
            LocalDate monthStart = LocalDate.of(targetYear, targetMonth, 1);
            LocalDate monthEnd = monthStart.withDayOfMonth(monthStart.lengthOfMonth());
            targetDates = new ArrayList<>();
            LocalDate cur = monthStart;
            while (!cur.isAfter(monthEnd)) {
                targetDates.add(cur);
                cur = cur.plusDays(1);
            }
            filename = "attendance_" + sanitize(student.getName()) + "_month_" + monthName + ".csv";
        }

        if (targetDates.isEmpty()) {
            String emptyCsv = "Roll No,Student Name,Date,Day,Status\n";
            return new CsvExportPayload(filename, emptyCsv.getBytes(StandardCharsets.UTF_8));
        }

        LocalDate rangeStart = targetDates.get(0);
        LocalDate rangeEnd = targetDates.get(targetDates.size() - 1);

        // Bulk fetch cancellations for student's class
        List<ClassCancellation> cancellations = classCancellationRepository.findByClassNameAndCancellationDateBetween(student.getClassName(), rangeStart, rangeEnd);
        Set<LocalDate> cancelledDates = cancellations.stream()
                .map(ClassCancellation::getCancellationDate)
                .collect(Collectors.toSet());

        // Bulk fetch student attendance records
        List<AttendanceRecordEntity> records = attendanceRecordRepository.findByStudentIdAndDateBetween(student.getId(), rangeStart, rangeEnd);
        Map<LocalDate, String> recordsByDate = records.stream()
                .collect(Collectors.toMap(AttendanceRecordEntity::getDate, r -> r.getStatus().toUpperCase(), (a, b) -> a));

        StringBuilder sb = new StringBuilder();
        sb.append("Roll No,Student Name,Date,Day,Status\n");

        String escapedRollNo = formatRollNoForCsv(student.getRollNo());
        String escapedStudentName = escapeCsv(student.getName());

        for (LocalDate d : targetDates) {
            String dateStr = d.format(MONTH_COL_FMT);
            String dayStr = d.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH);
            String status = resolveStatusLabel(d, now, recordsByDate.get(d), cancelledDates.contains(d));

            sb.append(escapedRollNo).append(",")
                    .append(escapedStudentName).append(",")
                    .append("\"").append(dateStr).append("\",")
                    .append("\"").append(dayStr).append("\",")
                    .append("\"").append(status).append("\"\n");
        }

        return new CsvExportPayload(filename, sb.toString().getBytes(StandardCharsets.UTF_8));
    }

    private String resolveStatusLabel(LocalDate date, LocalDate today, String recordedStatus, boolean isCancelled) {
        if (recordedStatus != null) {
            if ("PRESENT".equalsIgnoreCase(recordedStatus)) return "Present";
            if ("ABSENT".equalsIgnoreCase(recordedStatus)) return "Absent";
            if ("HOLIDAY".equalsIgnoreCase(recordedStatus)) return "Holiday";
            return recordedStatus.substring(0, 1).toUpperCase() + recordedStatus.substring(1).toLowerCase();
        }

        if (date.getDayOfWeek() == DayOfWeek.SUNDAY || date.getDayOfWeek() == DayOfWeek.FRIDAY || isCancelled) {
            return "Holiday";
        }

        if (date.isAfter(today)) {
            return "Future";
        }

        return "Not Marked";
    }

    private Set<String> parseAssignedClasses(String assignedClassesStr) {
        if (assignedClassesStr == null || assignedClassesStr.isBlank()) {
            return Collections.emptySet();
        }
        return Arrays.stream(assignedClassesStr.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toSet());
    }

    public static String formatRollNoForCsv(String rollNo) {
        if (rollNo == null || rollNo.isBlank()) {
            return "\"\"";
        }
        return "=\"" + rollNo.replace("\"", "\"\"") + "\"";
    }

    public static String escapeCsv(String value) {
        if (value == null) {
            return "\"\"";
        }
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }

    private String sanitize(String value) {
        if (value == null) return "export";
        return value.trim().replaceAll("\\s+", "_");
    }

    private String getMonthName(int year, int month) {
        return LocalDate.of(year, month, 1).getMonth().getDisplayName(TextStyle.FULL, Locale.ENGLISH);
    }
}
