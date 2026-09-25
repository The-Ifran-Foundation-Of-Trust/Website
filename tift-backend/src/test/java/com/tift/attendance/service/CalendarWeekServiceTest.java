package com.tift.attendance.service;

import com.tift.attendance.dto.CalendarWeek;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("CalendarWeekService Unit Tests")
class CalendarWeekServiceTest {

    private CalendarWeekService calendarWeekService;

    @BeforeEach
    void setUp() {
        calendarWeekService = new CalendarWeekService();
    }

    @Test
    @DisplayName("September 2026: 5 weeks with clamped Week 1 (Tue-Sun) and Week 5 (Mon-Wed)")
    void testSeptember2026_ClampedBoundaryWeeks() {
        List<CalendarWeek> weeks = calendarWeekService.getCalendarWeeksForMonth(2026, 9);
        assertNotNull(weeks);
        assertEquals(5, weeks.size());

        // Week 1: 2026-09-01 (Tue) to 2026-09-06 (Sun) - 6 days, Aug 31 excluded
        CalendarWeek w1 = weeks.get(0);
        assertEquals(1, w1.getWeekNumber());
        assertEquals(LocalDate.of(2026, 9, 1), w1.getStartDate());
        assertEquals(LocalDate.of(2026, 9, 6), w1.getEndDate());
        assertEquals(6, w1.getDates().size());
        assertEquals(LocalDate.of(2026, 9, 1), w1.getDates().get(0));
        assertEquals(LocalDate.of(2026, 9, 6), w1.getDates().get(5));

        // Week 2: 2026-09-07 (Mon) to 2026-09-13 (Sun) - 7 days
        CalendarWeek w2 = weeks.get(1);
        assertEquals(2, w2.getWeekNumber());
        assertEquals(LocalDate.of(2026, 9, 7), w2.getStartDate());
        assertEquals(LocalDate.of(2026, 9, 13), w2.getEndDate());
        assertEquals(7, w2.getDates().size());

        // Week 3: 2026-09-14 (Mon) to 2026-09-20 (Sun) - 7 days
        CalendarWeek w3 = weeks.get(2);
        assertEquals(3, w3.getWeekNumber());
        assertEquals(LocalDate.of(2026, 9, 14), w3.getStartDate());
        assertEquals(LocalDate.of(2026, 9, 20), w3.getEndDate());
        assertEquals(7, w3.getDates().size());

        // Week 4: 2026-09-21 (Mon) to 2026-09-27 (Sun) - 7 days
        CalendarWeek w4 = weeks.get(3);
        assertEquals(4, w4.getWeekNumber());
        assertEquals(LocalDate.of(2026, 9, 21), w4.getStartDate());
        assertEquals(LocalDate.of(2026, 9, 27), w4.getEndDate());
        assertEquals(7, w4.getDates().size());

        // Week 5: 2026-09-28 (Mon) to 2026-09-30 (Wed) - 3 days, Oct 1-4 excluded
        CalendarWeek w5 = weeks.get(4);
        assertEquals(5, w5.getWeekNumber());
        assertEquals(LocalDate.of(2026, 9, 28), w5.getStartDate());
        assertEquals(LocalDate.of(2026, 9, 30), w5.getEndDate());
        assertEquals(3, w5.getDates().size());
        assertEquals(LocalDate.of(2026, 9, 28), w5.getDates().get(0));
        assertEquals(LocalDate.of(2026, 9, 30), w5.getDates().get(2));
    }

    @Test
    @DisplayName("October 2026: 5 weeks with clamped Week 1 (Thu-Sun) and Week 5 (Mon-Sat)")
    void testOctober2026_ClampedBoundaryWeeks() {
        List<CalendarWeek> weeks = calendarWeekService.getCalendarWeeksForMonth(2026, 10);
        assertNotNull(weeks);
        assertEquals(5, weeks.size());

        // Week 1: 2026-10-01 (Thu) to 2026-10-04 (Sun) - 4 days
        CalendarWeek w1 = weeks.get(0);
        assertEquals(LocalDate.of(2026, 10, 1), w1.getStartDate());
        assertEquals(LocalDate.of(2026, 10, 4), w1.getEndDate());
        assertEquals(4, w1.getDates().size());

        // Week 5: 2026-10-26 (Mon) to 2026-10-31 (Sat) - 6 days (Nov 1 excluded)
        CalendarWeek w5 = weeks.get(4);
        assertEquals(LocalDate.of(2026, 10, 26), w5.getStartDate());
        assertEquals(LocalDate.of(2026, 10, 31), w5.getEndDate());
        assertEquals(6, w5.getDates().size());
    }

    @Test
    @DisplayName("February 2021: Non-leap year starting Monday has exactly 4 weeks of 7 days")
    void testFebruary2021_ExactFourWeeks() {
        List<CalendarWeek> weeks = calendarWeekService.getCalendarWeeksForMonth(2021, 2);
        assertNotNull(weeks);
        assertEquals(4, weeks.size());

        for (int i = 0; i < 4; i++) {
            assertEquals(7, weeks.get(i).getDates().size());
        }
        assertEquals(LocalDate.of(2021, 2, 1), weeks.get(0).getStartDate());
        assertEquals(LocalDate.of(2021, 2, 28), weeks.get(3).getEndDate());
    }

    @Test
    @DisplayName("August 2026: Spans 6 calendar rows (Aug 1 is Sat, Aug 31 is Mon)")
    void testAugust2026_SixCalendarWeeks() {
        List<CalendarWeek> weeks = calendarWeekService.getCalendarWeeksForMonth(2026, 8);
        assertNotNull(weeks);
        assertEquals(6, weeks.size());

        // Week 1: Aug 1 (Sat) to Aug 2 (Sun) - 2 days
        assertEquals(2, weeks.get(0).getDates().size());
        assertEquals(LocalDate.of(2026, 8, 1), weeks.get(0).getStartDate());
        assertEquals(LocalDate.of(2026, 8, 2), weeks.get(0).getEndDate());

        // Weeks 2 to 5: 7 days each
        for (int i = 1; i <= 4; i++) {
            assertEquals(7, weeks.get(i).getDates().size());
        }

        // Week 6: Aug 31 (Mon) - 1 day
        assertEquals(1, weeks.get(5).getDates().size());
        assertEquals(LocalDate.of(2026, 8, 31), weeks.get(5).getStartDate());
        assertEquals(LocalDate.of(2026, 8, 31), weeks.get(5).getEndDate());
    }

    @Test
    @DisplayName("February 2024: Leap year (29 days) is handled properly")
    void testLeapYearFebruary2024() {
        List<CalendarWeek> weeks = calendarWeekService.getCalendarWeeksForMonth(2024, 2);
        assertNotNull(weeks);
        assertEquals(5, weeks.size());

        // Last day must be Feb 29
        CalendarWeek lastWeek = weeks.get(weeks.size() - 1);
        assertEquals(LocalDate.of(2024, 2, 29), lastWeek.getEndDate());
    }

    @Test
    @DisplayName("Active Week Detection: September 25, 2026 maps to Week 4")
    void testFindActiveWeek_CurrentDate() {
        List<CalendarWeek> weeks = calendarWeekService.getCalendarWeeksForMonth(2026, 9);
        LocalDate target = LocalDate.of(2026, 9, 25);

        CalendarWeek activeWeek = calendarWeekService.findActiveWeek(weeks, target);
        assertNotNull(activeWeek);
        assertEquals(4, activeWeek.getWeekNumber());
        assertEquals(LocalDate.of(2026, 9, 21), activeWeek.getStartDate());
        assertEquals(LocalDate.of(2026, 9, 27), activeWeek.getEndDate());
    }

    @Test
    @DisplayName("Active Week Fallback: Target date outside requested month returns Week 1")
    void testFindActiveWeek_FallbackOutsideMonth() {
        List<CalendarWeek> weeks = calendarWeekService.getCalendarWeeksForMonth(2026, 9);

        // Date in October tested against September weeks
        CalendarWeek fallbackWeek = calendarWeekService.findActiveWeek(weeks, LocalDate.of(2026, 10, 15));
        assertNotNull(fallbackWeek);
        assertEquals(1, fallbackWeek.getWeekNumber());

        // Null target date returns Week 1
        CalendarWeek nullTargetWeek = calendarWeekService.findActiveWeek(weeks, null);
        assertNotNull(nullTargetWeek);
        assertEquals(1, nullTargetWeek.getWeekNumber());

        // Empty list returns null
        assertNull(calendarWeekService.findActiveWeek(List.of(), LocalDate.now()));
    }
}
