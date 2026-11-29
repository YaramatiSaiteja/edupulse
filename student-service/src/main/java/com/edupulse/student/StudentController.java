package com.edupulse.student;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/students")
public class StudentController {
    private final StudentService service;

    public StudentController(StudentService service) {
        this.service = service;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public List<Student> all() {
        return service.getAllStudents();
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public Student me(@AuthenticationPrincipal Jwt jwt) {
        return service.getStudentById(studentId(jwt));
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public Student updateMe(
            @RequestBody StudentProfileUpdateRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        return service.updateStudentProfile(studentId(jwt), request.name(), request.email());
    }

    public record StudentProfileUpdateRequest(String name, String email) {}

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public Student byId(@PathVariable Long id) {
        return service.getStudentById(id);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @ResponseStatus(HttpStatus.CREATED)
    public StudentCreationResponse create(
            @Valid @RequestBody StudentRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        StudentService.CreatedStudent created = service.createStudent(request, jwt.getTokenValue());
        return response(created.student());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public Student update(@PathVariable Long id, @Valid @RequestBody StudentRequest request) {
        return service.updateStudent(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        service.deleteStudent(id, jwt.getTokenValue());
    }

    @PostMapping("/accounts/activate")
    public StudentAccountResponse activate(@Valid @RequestBody StudentPasswordRequest request) {
        return accountResponse(service.activateAccount(request.username(), request.password()));
    }

    @PostMapping("/accounts/authenticate")
    public StudentAuthenticationResponse authenticate(@Valid @RequestBody StudentPasswordRequest request) {
        StudentService.StudentAuthentication authentication =
                service.authenticate(request.username(), request.password());
        return new StudentAuthenticationResponse(authentication.studentId());
    }

    private Long studentId(Jwt jwt) {
        Object claim = jwt.getClaim("studentId");
        if (claim instanceof Number number) {
            return number.longValue();
        }
        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "This student account is not linked to a roster record");
    }

    private StudentCreationResponse response(Student student) {
        return new StudentCreationResponse(
                student.getId(),
                student.getName(),
                student.getRollNumber(),
                student.getDepartment(),
                student.getYear(),
                student.getUsername(),
                student.getIsActivated(),
                student.getFacultyId(),
                student.getRole(),
                student.getStudentClass(),
                student.getSection(),
                student.getEmail());
    }

    private StudentAccountResponse accountResponse(Student student) {
        return new StudentAccountResponse(student.getId(), student.getUsername(), student.getIsActivated());
    }

    public record StudentCreationResponse(
            Long id,
            String name,
            String rollNumber,
            String department,
            Integer year,
            String username,
            boolean isActivated,
            Long facultyId,
            Student.Role role,
            String studentClass,
            String section,
            String email) {}

    public record StudentPasswordRequest(
            @NotBlank String username,
            @NotBlank @Size(min = 6) String password) {}

    public record StudentAccountResponse(Long studentId, String username, boolean isActivated) {}

    public record StudentAuthenticationResponse(Long studentId) {}
}
