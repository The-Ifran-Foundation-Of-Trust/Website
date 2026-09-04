package com.tift.academic.dto;

import java.util.List;

public class TeacherAnalyticsDto {
    private Integer teacherId;
    private String teacherName;
    private String username;
    private String rollNo;
    private List<String> assignedClasses;
    private int totalClasses;
    private double attendanceRate;
    private int classCancellations;
    private List<ClassStat> classBreakdown;

    public static class ClassStat {
        private String className;
        private int totalStudents;
        private double attendanceRate;

        public ClassStat() {}
        public ClassStat(String className, int totalStudents, double attendanceRate) {
            this.className = className;
            this.totalStudents = totalStudents;
            this.attendanceRate = attendanceRate;
        }

        public String getClassName() { return className; }
        public void setClassName(String className) { this.className = className; }
        public int getTotalStudents() { return totalStudents; }
        public void setTotalStudents(int totalStudents) { this.totalStudents = totalStudents; }
        public double getAttendanceRate() { return attendanceRate; }
        public void setAttendanceRate(double attendanceRate) { this.attendanceRate = attendanceRate; }
    }

    public TeacherAnalyticsDto() {}

    public TeacherAnalyticsDto(Integer teacherId, String teacherName, String username, String rollNo,
                               List<String> assignedClasses, int totalClasses, double attendanceRate,
                               int classCancellations, List<ClassStat> classBreakdown) {
        this.teacherId = teacherId;
        this.teacherName = teacherName;
        this.username = username;
        this.rollNo = rollNo;
        this.assignedClasses = assignedClasses;
        this.totalClasses = totalClasses;
        this.attendanceRate = attendanceRate;
        this.classCancellations = classCancellations;
        this.classBreakdown = classBreakdown;
    }

    public Integer getTeacherId() { return teacherId; }
    public void setTeacherId(Integer teacherId) { this.teacherId = teacherId; }
    public String getTeacherName() { return teacherName; }
    public void setTeacherName(String teacherName) { this.teacherName = teacherName; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getRollNo() { return rollNo; }
    public void setRollNo(String rollNo) { this.rollNo = rollNo; }
    public List<String> getAssignedClasses() { return assignedClasses; }
    public void setAssignedClasses(List<String> assignedClasses) { this.assignedClasses = assignedClasses; }
    public int getTotalClasses() { return totalClasses; }
    public void setTotalClasses(int totalClasses) { this.totalClasses = totalClasses; }
    public double getAttendanceRate() { return attendanceRate; }
    public void setAttendanceRate(double attendanceRate) { this.attendanceRate = attendanceRate; }
    public int getClassCancellations() { return classCancellations; }
    public void setClassCancellations(int classCancellations) { this.classCancellations = classCancellations; }
    public List<ClassStat> getClassBreakdown() { return classBreakdown; }
    public void setClassBreakdown(List<ClassStat> classBreakdown) { this.classBreakdown = classBreakdown; }
}
