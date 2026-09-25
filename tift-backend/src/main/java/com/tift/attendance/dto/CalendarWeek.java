package com.tift.attendance.dto;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

public class CalendarWeek {
    private final int weekNumber;
    private final LocalDate startDate;
    private final LocalDate endDate;
    private final List<LocalDate> dates;

    public CalendarWeek(int weekNumber, LocalDate startDate, LocalDate endDate, List<LocalDate> dates) {
        this.weekNumber = weekNumber;
        this.startDate = startDate;
        this.endDate = endDate;
        this.dates = dates != null ? Collections.unmodifiableList(dates) : Collections.emptyList();
    }

    public int getWeekNumber() {
        return weekNumber;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public List<LocalDate> getDates() {
        return dates;
    }
}
