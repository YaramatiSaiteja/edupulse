package com.edupulse.student;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record StudentRequest(
        @NotBlank(message = "Name is required") String name,
        @NotBlank(message = "Roll number is required") String rollNumber,
        @NotBlank(message = "Department is required") String department,
        @NotNull(message = "Year is required") @Min(value = 1, message = "Year must be positive") Integer year,
        @NotBlank(message = "Username is required") String username) {
}
