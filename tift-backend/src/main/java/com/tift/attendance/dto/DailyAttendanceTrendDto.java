package com.tift.attendance.dto;

public class DailyAttendanceTrendDto {
    private String date;
    private String dayName;
    private int present;
    private int absent;
    private double attendancePercentage;

    public DailyAttendanceTrendDto() {}

    public DailyAttendanceTrendDto(String date, String dayName, int present, int absent, double attendancePercentage) {
        this.date = date;
        this.dayName = dayName;
        this.present = present;
        this.absent = absent;
        this.attendancePercentage = attendancePercentage;
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public String getDayName() {
        return dayName;
    }

    public void setDayName(String dayName) {
        this.dayName = dayName;
    }

    public int getPresent() {
        return present;
    }

    public void setPresent(int present) {
        this.present = present;
    }

    public int getAbsent() {
        return absent;
    }

    public void setAbsent(int absent) {
        this.absent = absent;
    }

    public double getAttendancePercentage() {
        return attendancePercentage;
    }

    public void setAttendancePercentage(double attendancePercentage) {
        this.attendancePercentage = attendancePercentage;
    }
}
