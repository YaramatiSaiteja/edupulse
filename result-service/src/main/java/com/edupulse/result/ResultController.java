package com.edupulse.result;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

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
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.deleteResult(id);
    }
}