package com.tift.library.dto;

import java.util.List;

public class LibraryStatsDto {

    private int streak;
    private int rank;
    private List<WeeklyStat> weeklyStats;

    public LibraryStatsDto(int streak, int rank, List<WeeklyStat> weeklyStats) {
        this.streak = streak;
        this.rank = rank;
        this.weeklyStats = weeklyStats;
    }

    public int getStreak() { return streak; }
    public void setStreak(int streak) { this.streak = streak; }

    public int getRank() { return rank; }
    public void setRank(int rank) { this.rank = rank; }

    public List<WeeklyStat> getWeeklyStats() { return weeklyStats; }
    public void setWeeklyStats(List<WeeklyStat> weeklyStats) { this.weeklyStats = weeklyStats; }

    public static class WeeklyStat {
        private String name;
        private double hours;

        public WeeklyStat(String name, double hours) {
            this.name = name;
            this.hours = hours;
        }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public double getHours() { return hours; }
        public void setHours(double hours) { this.hours = hours; }
    }
}
