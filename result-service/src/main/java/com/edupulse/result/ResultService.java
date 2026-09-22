package com.edupulse.result;

import java.util.List;

public interface ResultService {
    List<Result> getAllResults();
    Result getResultById(Long id);
    List<Result> getResultsByStudentId(Long studentId);
    Result createResult(ResultRequest request);
    Result updateResult(Long id, ResultRequest request);
    void deleteResult(Long id);
}
