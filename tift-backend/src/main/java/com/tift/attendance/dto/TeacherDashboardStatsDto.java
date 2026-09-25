package com.tift.attendance.dto;

public class TeacherDashboardStatsDto {
    private int totalStudents;
    private int totalPresent;
    private int totalAbsent;
    private double overallAttendancePercentage;

    public TeacherDashboardStatsDto() {}

    public TeacherDashboardStatsDto(int totalStudents, int totalPresent, int totalAbsent, double overallAttendancePercentage) {
        this.totalStudents = totalStudents;
        this.totalPresent = totalPresent;
        this.totalAbsent = totalAbsent;
        this.overallAttendancePercentage = overallAttendancePercentage;
    }

    public TeacherDashboardStatsDto(int totalPresent, int totalAbsent, double overallAttendancePercentage) {
        this(0, totalPresent, totalAbsent, overallAttendancePercentage);
    }

    public int getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(int totalStudents) {
        this.totalStudents = totalStudents;
    }

    public int getTotalPresent() {
        return totalPresent;
    }

    public void setTotalPresent(int totalPresent) {
        this.totalPresent = totalPresent;
    }

    public int getTotalAbsent() {
        return totalAbsent;
    }

    public void setTotalAbsent(int totalAbsent) {
        this.totalAbsent = totalAbsent;
    }

    public double getOverallAttendancePercentage() {
        return overallAttendancePercentage;
    }

    public void setOverallAttendancePercentage(double overallAttendancePercentage) {
        this.overallAttendancePercentage = overallAttendancePercentage;
    }
}
