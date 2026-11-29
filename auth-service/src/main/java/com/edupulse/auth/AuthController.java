package com.edupulse.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final String INVALID_STUDENT_USERNAME =
            "Invalid username. Please contact your faculty.";

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final StudentEnrollmentClient studentEnrollmentClient;

    public AuthController(
            UserRepository users,
            PasswordEncoder encoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            StudentEnrollmentClient studentEnrollmentClient) {
        this.users = users;
        this.encoder = encoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.studentEnrollmentClient = studentEnrollmentClient;
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody LoginRequest request) {
        String cleanUsername = request.username() == null ? "" : request.username().trim();
        User user = cleanUsername.isBlank()
                ? null
                : users.findByUsername(cleanUsername)
                    .or(() -> users.findByUsernameIgnoreCase(cleanUsername))
                    .orElse(null);
        if (user != null
                && User.Role.STUDENT == User.Role.valueOf(user.getRole())
                && user.hasExternalCredentials()) {
            StudentEnrollmentClient.StudentAuthentication student =
                    studentEnrollmentClient.authenticateStudent(user.getUsername(), request.password());
            if (user.getStudentId() == null || !user.getStudentId().equals(student.studentId())) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password.");
            }
            return loginResponse(user);
        }

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(user != null ? user.getUsername() : cleanUsername, request.password()));
        } catch (AuthenticationException ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        if (user == null) {
            user = users.findByUsername(cleanUsername)
                    .or(() -> users.findByUsernameIgnoreCase(cleanUsername))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
        }

        if (User.Role.STUDENT == User.Role.valueOf(user.getRole()) && user.getStudentId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "This student account is not linked to a faculty-created student record.");
        }
        return loginResponse(user);
    }

    @PostMapping("/register")
    @Transactional
    public ResponseEntity<Map<String, String>> register(@Valid @RequestBody RegisterRequest request) {
        String username = request.username().trim();
        User.Role role;
        try {
            role = request.role() == null
                    ? User.Role.FACULTY
                    : User.Role.valueOf(request.role().trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported account role");
        }

        if (role == User.Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrator accounts cannot self-register");
        }

        User existing = users.findByUsername(username).orElse(null);
        if (role == User.Role.STUDENT) {
            if (request.password().length() < 6) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Password must contain at least 6 characters.");
            }
            if (existing == null
                    || User.Role.STUDENT != User.Role.valueOf(existing.getRole())
                    || !existing.hasExternalCredentials()
                    || existing.getStudentId() == null) {
                return ResponseEntity.badRequest().body(Map.of("message", INVALID_STUDENT_USERNAME));
            }

            studentEnrollmentClient.activateStudent(username, request.password());
            return ResponseEntity.ok(Map.of("message", "Student account activated. Please sign in."));
        }

        if (existing != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists");
        }

        users.save(new User(username, encoder.encode(request.password()), role));
        return ResponseEntity.ok(Map.of("message", "User registered"));
    }

    @PostMapping("/student-accounts")
    @ResponseStatus(HttpStatus.CREATED)
    public StudentAccountReservation reserveStudentAccount(
            @Valid @RequestBody StudentAccountRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        User faculty = users.findByUsername(jwt.getSubject())
                .filter(user -> user.getRole().equals(User.Role.FACULTY.name())
                        || user.getRole().equals(User.Role.ADMIN.name()))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "Faculty authentication is required"));
        String username = request.username().trim();
        if (users.existsByUsername(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists");
        }

        User studentAccount = new User(
                username,
                encoder.encode(UUID.randomUUID().toString()),
                User.Role.STUDENT,
                request.studentId(),
                true);
        users.saveAndFlush(studentAccount);
        return new StudentAccountReservation(faculty.getId());
    }

    @DeleteMapping("/student-accounts/{studentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void deleteStudentAccount(@PathVariable Long studentId) {
        users.findByStudentId(studentId)
                .filter(user -> User.Role.STUDENT.name().equals(user.getRole()) && user.hasExternalCredentials())
                .ifPresent(users::delete);
    }

    private Map<String, Object> loginResponse(User user) {
        return Map.of(
                "token", jwtService.createToken(user),
                "username", user.getUsername(),
                "role", user.getRole());
    }

    public record LoginRequest(String username, String password) {}

    public record RegisterRequest(
            @NotBlank String username,
            @NotBlank String password,
            String role) {}

    public record StudentAccountRequest(
            @NotBlank String username,
            @NotNull Long studentId) {}

    public record StudentAccountReservation(Long facultyId) {}
}
