package com.edupulse.attendance;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record AttendanceRequest(
        @NotNull(message = "Student id is required") Long studentId,
        @NotNull(message = "Attendance date is required") LocalDate date,
        @NotNull(message = "Attendance status is required") Attendance.Status status) {
}
