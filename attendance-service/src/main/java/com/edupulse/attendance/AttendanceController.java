package com.edupulse.attendance;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {
    private final AttendanceService service;

    public AttendanceController(AttendanceService service) {
        this.service = service;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public List<Attendance> all(@RequestParam(required = false) Long studentId) {
        return studentId == null ? service.getAllAttendance() : service.getAttendanceByStudentId(studentId);
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public List<Attendance> mine(@AuthenticationPrincipal Jwt jwt) {
        return service.getAttendanceByStudentId(studentId(jwt));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public Attendance byId(@PathVariable Long id) {
        return service.getAttendanceById(id);
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public List<Attendance> byStudent(@PathVariable Long studentId) {
        return service.getAttendanceByStudentId(studentId);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @ResponseStatus(HttpStatus.CREATED)
    public Attendance create(@Valid @RequestBody AttendanceRequest request) {
        return service.createAttendance(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public Attendance update(@PathVariable Long id, @Valid @RequestBody AttendanceRequest request) {
        return service.updateAttendance(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.deleteAttendance(id);
    }

    private Long studentId(Jwt jwt) {
        Object claim = jwt.getClaim("studentId");
        if (claim instanceof Number number) {
            return number.longValue();
        }
        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "This student account is not linked to a roster record");
    }
}