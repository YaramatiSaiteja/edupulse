package com.edupulse.result;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/results")
public class ResultController {
    private final ResultService service;

    public ResultController(ResultService service) {
        this.service = service;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public List<Result> all(@RequestParam(required = false) Long studentId) {
        return studentId == null ? service.getAllResults() : service.getResultsByStudentId(studentId);
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public List<Result> mine(@AuthenticationPrincipal Jwt jwt) {
        return service.getResultsByStudentId(studentId(jwt));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public Result byId(@PathVariable Long id) {
        return service.getResultById(id);
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public List<Result> byStudent(@PathVariable Long studentId) {
        return service.getResultsByStudentId(studentId);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @ResponseStatus(HttpStatus.CREATED)
    public Result create(@Valid @RequestBody ResultRequest request) {
        return service.createResult(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public Result update(@PathVariable Long id, @Valid @RequestBody ResultRequest request) {
        return service.updateResult(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.deleteResult(id);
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