package com.tift.attendance.service;

import com.tift.attendance.dto.CalendarWeek;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class CalendarWeekService {

    /**
     * Dynamically breaks any month into calendar row weeks (Monday to Sunday),
     * clamping out-of-month days so that Week 1 starts on day 1 of the month,
     * and the last week ends on the last day of the month.
     */
    public List<CalendarWeek> getCalendarWeeksForMonth(int year, int month) {
        LocalDate monthStart = LocalDate.of(year, month, 1);
        LocalDate monthEnd = monthStart.withDayOfMonth(monthStart.lengthOfMonth());

        List<CalendarWeek> weeks = new ArrayList<>();
        int weekNum = 1;
        LocalDate cur = monthStart;

        while (!cur.isAfter(monthEnd)) {
            LocalDate weekStart = cur;
            int daysUntilSunday = DayOfWeek.SUNDAY.getValue() - cur.getDayOfWeek().getValue();
            LocalDate weekEnd = cur.plusDays(daysUntilSunday);
            if (weekEnd.isAfter(monthEnd)) {
                weekEnd = monthEnd;
            }

            List<LocalDate> weekDates = new ArrayList<>();
            LocalDate d = weekStart;
            while (!d.isAfter(weekEnd)) {
                weekDates.add(d);
                d = d.plusDays(1);
            }

            weeks.add(new CalendarWeek(weekNum, weekStart, weekEnd, weekDates));
            weekNum++;
            cur = weekEnd.plusDays(1);
        }

        return Collections.unmodifiableList(weeks);
    }

    /**
     * Resolves the active week containing targetDate.
     * If targetDate falls outside the month bounds, safely falls back to Week 1.
     */
    public CalendarWeek findActiveWeek(List<CalendarWeek> weeks, LocalDate targetDate) {
        if (weeks == null || weeks.isEmpty()) {
            return null;
        }

        if (targetDate != null) {
            for (CalendarWeek week : weeks) {
                if (!targetDate.isBefore(week.getStartDate()) && !targetDate.isAfter(week.getEndDate())) {
                    return week;
                }
            }
        }

        return weeks.get(0);
    }
}
