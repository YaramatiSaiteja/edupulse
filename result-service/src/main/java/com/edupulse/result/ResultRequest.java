package com.edupulse.result;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ResultRequest(
        @NotNull(message = "Student id is required") Long studentId,
        @NotBlank(message = "Subject is required") String subject,
        @NotNull(message = "Marks are required") @Min(value = 0, message = "Marks must be greater than or equal to 0") @Max(value = 100, message = "Marks must be less than or equal to 100") Double marks) {
}
