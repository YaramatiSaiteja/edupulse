package com.edupulse.student;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record StudentRequest(
        @NotBlank(message = "Name is required") String name,
        @NotBlank(message = "Class name is required") String studentClass,
        @NotBlank(message = "Section is required") String section,
        @Email(message = "Email must be valid") String email) {
}
