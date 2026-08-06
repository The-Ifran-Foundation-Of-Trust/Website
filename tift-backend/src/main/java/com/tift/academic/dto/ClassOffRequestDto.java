package com.tift.academic.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class ClassOffRequestDto {

    @NotBlank(message = "className is required")
    private String className;

    @NotNull(message = "cancellationDate is required")
    private LocalDate cancellationDate;

    @NotBlank(message = "reason is required")
    private String reason;

    public ClassOffRequestDto() {}

    public ClassOffRequestDto(String className, LocalDate cancellationDate, String reason) {
        this.className = className;
        this.cancellationDate = cancellationDate;
        this.reason = reason;
    }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public LocalDate getCancellationDate() { return cancellationDate; }
    public void setCancellationDate(LocalDate cancellationDate) { this.cancellationDate = cancellationDate; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
