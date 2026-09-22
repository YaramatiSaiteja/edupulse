package com.edupulse.result;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ResultServiceImpl implements ResultService {
    private final ResultRepository repository;
    private final StudentClient students;

    public ResultServiceImpl(ResultRepository repository, StudentClient students) {
        this.repository = repository;
        this.students = students;
    }

    @Override
    public List<Result> getAllResults() {
        return repository.findAll();
    }

    @Override
    public Result getResultById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Result not found"));
    }

    @Override
    public List<Result> getResultsByStudentId(Long studentId) {
        return repository.findByStudentId(studentId);
    }

    @Override
    public Result createResult(ResultRequest request) {
        if (!students.exists(request.studentId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found");
        }
        Result result = new Result(request.studentId(), request.subject(), request.marks());
        return repository.save(result);
    }

    @Override
    public Result updateResult(Long id, ResultRequest request) {
        Result result = getResultById(id);
        if (!students.exists(request.studentId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found");
        }
        result.update(request.studentId(), request.subject(), request.marks());
        return repository.save(result);
    }

    @Override
    public void deleteResult(Long id) {
        repository.delete(getResultById(id));
    }
}
