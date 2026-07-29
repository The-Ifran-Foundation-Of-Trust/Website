package com.tift.library.dto;

import java.util.List;

public class AdminLibraryAttendanceDto {
    private long todayVisits;
    private long weeklyVisits;
    private List<LiveActivityItem> liveActivity;
    private List<WeeklyDataItem> weeklyData;

    public AdminLibraryAttendanceDto() {}

    public AdminLibraryAttendanceDto(long todayVisits, long weeklyVisits, List<LiveActivityItem> liveActivity, List<WeeklyDataItem> weeklyData) {
        this.todayVisits = todayVisits;
        this.weeklyVisits = weeklyVisits;
        this.liveActivity = liveActivity;
        this.weeklyData = weeklyData;
    }

    public long getTodayVisits() { return todayVisits; }
    public void setTodayVisits(long todayVisits) { this.todayVisits = todayVisits; }

    public long getWeeklyVisits() { return weeklyVisits; }
    public void setWeeklyVisits(long weeklyVisits) { this.weeklyVisits = weeklyVisits; }

    public List<LiveActivityItem> getLiveActivity() { return liveActivity; }
    public void setLiveActivity(List<LiveActivityItem> liveActivity) { this.liveActivity = liveActivity; }

    public List<WeeklyDataItem> getWeeklyData() { return weeklyData; }
    public void setWeeklyData(List<WeeklyDataItem> weeklyData) { this.weeklyData = weeklyData; }

    public static class LiveActivityItem {
        private Integer id;
        private String user;
        private String action;
        private String time;
        private String date;

        public LiveActivityItem() {}

        public LiveActivityItem(Integer id, String user, String action, String time, String date) {
            this.id = id;
            this.user = user;
            this.action = action;
            this.time = time;
            this.date = date;
        }

        public Integer getId() { return id; }
        public void setId(Integer id) { this.id = id; }

        public String getUser() { return user; }
        public void setUser(String user) { this.user = user; }

        public String getAction() { return action; }
        public void setAction(String action) { this.action = action; }

        public String getTime() { return time; }
        public void setTime(String time) { this.time = time; }

        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }
    }

    public static class WeeklyDataItem {
        private String name;
        private long visits;

        public WeeklyDataItem() {}

        public WeeklyDataItem(String name, long visits) {
            this.name = name;
            this.visits = visits;
        }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public long getVisits() { return visits; }
        public void setVisits(long visits) { this.visits = visits; }
    }
}
