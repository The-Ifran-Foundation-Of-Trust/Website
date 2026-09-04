package com.tift.academic.dto;

import com.tift.attendance.dto.DailyAttendanceTrendDto;
import java.util.List;

public class AdminDashboardGraphsDto {
    private List<DailyAttendanceTrendDto> dailyTrends;
    private List<ClassDistributionDto> classDistribution;

    public static class ClassDistributionDto {
        private String className;
        private int studentCount;
        private double attendanceRate;

        public ClassDistributionDto() {}
        public ClassDistributionDto(String className, int studentCount, double attendanceRate) {
            this.className = className;
            this.studentCount = studentCount;
            this.attendanceRate = attendanceRate;
        }

        public String getClassName() { return className; }
        public void setClassName(String className) { this.className = className; }
        public int getStudentCount() { return studentCount; }
        public void setStudentCount(int studentCount) { this.studentCount = studentCount; }
        public double getAttendanceRate() { return attendanceRate; }
        public void setAttendanceRate(double attendanceRate) { this.attendanceRate = attendanceRate; }
    }

    public AdminDashboardGraphsDto() {}
    public AdminDashboardGraphsDto(List<DailyAttendanceTrendDto> dailyTrends, List<ClassDistributionDto> classDistribution) {
        this.dailyTrends = dailyTrends;
        this.classDistribution = classDistribution;
    }

    public List<DailyAttendanceTrendDto> getDailyTrends() { return dailyTrends; }
    public void setDailyTrends(List<DailyAttendanceTrendDto> dailyTrends) { this.dailyTrends = dailyTrends; }
    public List<ClassDistributionDto> getClassDistribution() { return classDistribution; }
    public void setClassDistribution(List<ClassDistributionDto> classDistribution) { this.classDistribution = classDistribution; }
}
