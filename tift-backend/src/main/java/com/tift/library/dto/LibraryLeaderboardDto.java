package com.tift.library.dto;

public class LibraryLeaderboardDto {
    private int rank;
    private Integer id;
    private String name;
    private String username;
    private String streak;
    private double hours;

    public LibraryLeaderboardDto() {}

    public LibraryLeaderboardDto(int rank, Integer id, String name, String username, String streak, double hours) {
        this.rank = rank;
        this.id = id;
        this.name = name;
        this.username = username;
        this.streak = streak;
        this.hours = hours;
    }

    public int getRank() {
        return rank;
    }

    public void setRank(int rank) {
        this.rank = rank;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getStreak() {
        return streak;
    }

    public void setStreak(String streak) {
        this.streak = streak;
    }

    public double getHours() {
        return hours;
    }

    public void setHours(double hours) {
        this.hours = hours;
    }
}
