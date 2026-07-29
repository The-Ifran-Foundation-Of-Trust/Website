package com.tift.attendance.dto;

import java.util.List;

public class StudentAnalyticsDto {
    private double attendancePercentage;
    private int currentStreak;
    private int longestStreak;
    private int totalAttended;
    private int totalClasses;
    private List<WeeklyTrendDto> weeklyTrend;
    private List<MonthlyDistributionDto> monthlyDistribution;

    public StudentAnalyticsDto() {}

    public StudentAnalyticsDto(double attendancePercentage, int currentStreak, int longestStreak, int totalAttended, int totalClasses, List<WeeklyTrendDto> weeklyTrend, List<MonthlyDistributionDto> monthlyDistribution) {
        this.attendancePercentage = attendancePercentage;
        this.currentStreak = currentStreak;
        this.longestStreak = longestStreak;
        this.totalAttended = totalAttended;
        this.totalClasses = totalClasses;
        this.weeklyTrend = weeklyTrend;
        this.monthlyDistribution = monthlyDistribution;
    }

    public double getAttendancePercentage() {
        return attendancePercentage;
    }

    public void setAttendancePercentage(double attendancePercentage) {
        this.attendancePercentage = attendancePercentage;
    }

    public int getCurrentStreak() {
        return currentStreak;
    }

    public void setCurrentStreak(int currentStreak) {
        this.currentStreak = currentStreak;
    }

    public int getLongestStreak() {
        return longestStreak;
    }

    public void setLongestStreak(int longestStreak) {
        this.longestStreak = longestStreak;
    }

    public int getTotalAttended() {
        return totalAttended;
    }

    public void setTotalAttended(int totalAttended) {
        this.totalAttended = totalAttended;
    }

    public int getTotalClasses() {
        return totalClasses;
    }

    public void setTotalClasses(int totalClasses) {
        this.totalClasses = totalClasses;
    }

    public List<WeeklyTrendDto> getWeeklyTrend() {
        return weeklyTrend;
    }

    public void setWeeklyTrend(List<WeeklyTrendDto> weeklyTrend) {
        this.weeklyTrend = weeklyTrend;
    }

    public List<MonthlyDistributionDto> getMonthlyDistribution() {
        return monthlyDistribution;
    }

    public void setMonthlyDistribution(List<MonthlyDistributionDto> monthlyDistribution) {
        this.monthlyDistribution = monthlyDistribution;
    }

    public static class WeeklyTrendDto {
        private String week;
        private int present;
        private int absent;

        public WeeklyTrendDto() {}

        public WeeklyTrendDto(String week, int present, int absent) {
            this.week = week;
            this.present = present;
            this.absent = absent;
        }

        public String getWeek() { return week; }
        public void setWeek(String week) { this.week = week; }
        public int getPresent() { return present; }
        public void setPresent(int present) { this.present = present; }
        public int getAbsent() { return absent; }
        public void setAbsent(int absent) { this.absent = absent; }
    }

    public static class MonthlyDistributionDto {
        private String month;
        private double percentage;

        public MonthlyDistributionDto() {}

        public MonthlyDistributionDto(String month, double percentage) {
            this.month = month;
            this.percentage = percentage;
        }

        public String getMonth() { return month; }
        public void setMonth(String month) { this.month = month; }
        public double getPercentage() { return percentage; }
        public void setPercentage(double percentage) { this.percentage = percentage; }
    }
}
