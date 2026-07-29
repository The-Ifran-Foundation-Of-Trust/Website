package com.tift.academic.dto;

public class AdminDashboardStatsDto {
    private long totalTeachers;
    private long totalStudents;
    private long libraryStudents;
    private double attendanceTodayPercentage;

    public AdminDashboardStatsDto() {}

    public AdminDashboardStatsDto(long totalTeachers, long totalStudents, long libraryStudents, double attendanceTodayPercentage) {
        this.totalTeachers = totalTeachers;
        this.totalStudents = totalStudents;
        this.libraryStudents = libraryStudents;
        this.attendanceTodayPercentage = attendanceTodayPercentage;
    }

    public long getTotalTeachers() { return totalTeachers; }
    public void setTotalTeachers(long totalTeachers) { this.totalTeachers = totalTeachers; }

    public long getTotalStudents() { return totalStudents; }
    public void setTotalStudents(long totalStudents) { this.totalStudents = totalStudents; }

    public long getLibraryStudents() { return libraryStudents; }
    public void setLibraryStudents(long libraryStudents) { this.libraryStudents = libraryStudents; }

    public double getAttendanceTodayPercentage() { return attendanceTodayPercentage; }
    public void setAttendanceTodayPercentage(double attendanceTodayPercentage) { this.attendanceTodayPercentage = attendanceTodayPercentage; }
}
