package com.tift.library.dto;

import java.util.List;

public class LibraryMemberAnalyticsDto {
    private Integer studentId;
    private String name;
    private String username;
    private String rollNo;
    private int rank;
    private int currentStreak;
    private int longestStreak;
    private int totalDaysAttended;
    private double totalHoursStudied;
    private String averageSessionDuration;
    private List<DailyHoursDto> weeklyHours;
    private List<RecentVisitDto> recentVisits;

    public LibraryMemberAnalyticsDto() {}

    public LibraryMemberAnalyticsDto(Integer studentId, String name, String username, String rollNo,
                                     int rank, int currentStreak, int longestStreak, int totalDaysAttended,
                                     double totalHoursStudied, String averageSessionDuration,
                                     List<DailyHoursDto> weeklyHours, List<RecentVisitDto> recentVisits) {
        this.studentId = studentId;
        this.name = name;
        this.username = username;
        this.rollNo = rollNo;
        this.rank = rank;
        this.currentStreak = currentStreak;
        this.longestStreak = longestStreak;
        this.totalDaysAttended = totalDaysAttended;
        this.totalHoursStudied = totalHoursStudied;
        this.averageSessionDuration = averageSessionDuration;
        this.weeklyHours = weeklyHours;
        this.recentVisits = recentVisits;
    }

    public Integer getStudentId() { return studentId; }
    public void setStudentId(Integer studentId) { this.studentId = studentId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getRollNo() { return rollNo; }
    public void setRollNo(String rollNo) { this.rollNo = rollNo; }
    public int getRank() { return rank; }
    public void setRank(int rank) { this.rank = rank; }
    public int getCurrentStreak() { return currentStreak; }
    public void setCurrentStreak(int currentStreak) { this.currentStreak = currentStreak; }
    public int getLongestStreak() { return longestStreak; }
    public void setLongestStreak(int longestStreak) { this.longestStreak = longestStreak; }
    public int getTotalDaysAttended() { return totalDaysAttended; }
    public void setTotalDaysAttended(int totalDaysAttended) { this.totalDaysAttended = totalDaysAttended; }
    public double getTotalHoursStudied() { return totalHoursStudied; }
    public void setTotalHoursStudied(double totalHoursStudied) { this.totalHoursStudied = totalHoursStudied; }
    public String getAverageSessionDuration() { return averageSessionDuration; }
    public void setAverageSessionDuration(String averageSessionDuration) { this.averageSessionDuration = averageSessionDuration; }
    public List<DailyHoursDto> getWeeklyHours() { return weeklyHours; }
    public void setWeeklyHours(List<DailyHoursDto> weeklyHours) { this.weeklyHours = weeklyHours; }
    public List<RecentVisitDto> getRecentVisits() { return recentVisits; }
    public void setRecentVisits(List<RecentVisitDto> recentVisits) { this.recentVisits = recentVisits; }

    public static class DailyHoursDto {
        private String name;
        private double hours;

        public DailyHoursDto() {}
        public DailyHoursDto(String name, double hours) {
            this.name = name;
            this.hours = hours;
        }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public double getHours() { return hours; }
        public void setHours(double hours) { this.hours = hours; }
    }

    public static class RecentVisitDto {
        private Integer id;
        private String date;
        private String entryTime;
        private String exitTime;
        private Integer durationMinutes;
        private Double hoursStudied;
        private boolean attended;

        public RecentVisitDto() {}
        public RecentVisitDto(Integer id, String date, String entryTime, String exitTime,
                              Integer durationMinutes, Double hoursStudied, boolean attended) {
            this.id = id;
            this.date = date;
            this.entryTime = entryTime;
            this.exitTime = exitTime;
            this.durationMinutes = durationMinutes;
            this.hoursStudied = hoursStudied;
            this.attended = attended;
        }

        public Integer getId() { return id; }
        public void setId(Integer id) { this.id = id; }
        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }
        public String getEntryTime() { return entryTime; }
        public void setEntryTime(String entryTime) { this.entryTime = entryTime; }
        public String getExitTime() { return exitTime; }
        public void setExitTime(String exitTime) { this.exitTime = exitTime; }
        public Integer getDurationMinutes() { return durationMinutes; }
        public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
        public Double getHoursStudied() { return hoursStudied; }
        public void setHoursStudied(Double hoursStudied) { this.hoursStudied = hoursStudied; }
        public boolean isAttended() { return attended; }
        public void setAttended(boolean attended) { this.attended = attended; }
    }
}
