package com.tift.library.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "library_operating_schedules")
public class LibraryOperatingSchedule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "\"openTime\"", nullable = false)
    private String openTime = "08:00";

    @Column(name = "\"closeTime\"", nullable = false)
    private String closeTime = "20:00";

    public LibraryOperatingSchedule() {}

    public LibraryOperatingSchedule(String openTime, String closeTime) {
        this.openTime = openTime;
        this.closeTime = closeTime;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getOpenTime() {
        return openTime;
    }

    public void setOpenTime(String openTime) {
        this.openTime = openTime;
    }

    public String getCloseTime() {
        return closeTime;
    }

    public void setCloseTime(String closeTime) {
        this.closeTime = closeTime;
    }
}
