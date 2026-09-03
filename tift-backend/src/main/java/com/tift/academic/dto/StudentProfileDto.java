package com.tift.academic.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public class StudentProfileDto {

    private String username;
    private String name;

    @JsonProperty("class")
    private String className;

    private String email;
    private double attendancePercentage;
    private List<MonthlyAttendance> attendanceHistory;
    private String rollNo;

    public StudentProfileDto() {}

    public StudentProfileDto(String username, String name, String className, String email,
                              double attendancePercentage, List<MonthlyAttendance> attendanceHistory) {
        this(username, name, className, email, attendancePercentage, attendanceHistory, "N/A");
    }

    public StudentProfileDto(String username, String name, String className, String email,
                              double attendancePercentage, List<MonthlyAttendance> attendanceHistory, String rollNo) {
        this.username = username;
        this.name = name;
        this.className = className;
        this.email = email;
        this.attendancePercentage = attendancePercentage;
        this.attendanceHistory = attendanceHistory;
        this.rollNo = rollNo;
    }

    public String getRollNo() { return rollNo; }
    public void setRollNo(String rollNo) { this.rollNo = rollNo; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    @JsonProperty("class")
    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public double getAttendancePercentage() { return attendancePercentage; }
    public void setAttendancePercentage(double attendancePercentage) { this.attendancePercentage = attendancePercentage; }

    public List<MonthlyAttendance> getAttendanceHistory() { return attendanceHistory; }
    public void setAttendanceHistory(List<MonthlyAttendance> attendanceHistory) { this.attendanceHistory = attendanceHistory; }

    public static class MonthlyAttendance {
        private String month;
        private double percentage;

        public MonthlyAttendance(String month, double percentage) {
            this.month = month;
            this.percentage = percentage;
        }

        public String getMonth() { return month; }
        public void setMonth(String month) { this.month = month; }
        public double getPercentage() { return percentage; }
        public void setPercentage(double percentage) { this.percentage = percentage; }
    }
}
