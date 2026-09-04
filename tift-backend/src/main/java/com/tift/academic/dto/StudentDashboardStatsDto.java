package com.tift.academic.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class StudentDashboardStatsDto {

    private String name;

    @JsonProperty("class")
    private String className;

    private int monthlyClassesAttended;
    private int currentStreak;
    private PieChartDto pieChart;

    public StudentDashboardStatsDto() {}

    public StudentDashboardStatsDto(String name, String className, int monthlyClassesAttended,
                                    int currentStreak, PieChartDto pieChart) {
        this.name = name;
        this.className = className;
        this.monthlyClassesAttended = monthlyClassesAttended;
        this.currentStreak = currentStreak;
        this.pieChart = pieChart;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    @JsonProperty("class")
    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public int getMonthlyClassesAttended() { return monthlyClassesAttended; }
    public void setMonthlyClassesAttended(int monthlyClassesAttended) { this.monthlyClassesAttended = monthlyClassesAttended; }

    public int getCurrentStreak() { return currentStreak; }
    public void setCurrentStreak(int currentStreak) { this.currentStreak = currentStreak; }

    public PieChartDto getPieChart() { return pieChart; }
    public void setPieChart(PieChartDto pieChart) { this.pieChart = pieChart; }

    public static class PieChartDto {
        private int attended;
        private int absent;
        private int upcoming;

        public PieChartDto() {}

        public PieChartDto(int attended, int absent) {
            this.attended = attended;
            this.absent = absent;
            this.upcoming = 0;
        }

        public PieChartDto(int attended, int absent, int upcoming) {
            this.attended = attended;
            this.absent = absent;
            this.upcoming = upcoming;
        }

        public int getAttended() { return attended; }
        public void setAttended(int attended) { this.attended = attended; }
        public int getAbsent() { return absent; }
        public void setAbsent(int absent) { this.absent = absent; }
        public int getUpcoming() { return upcoming; }
        public void setUpcoming(int upcoming) { this.upcoming = upcoming; }
    }
}
