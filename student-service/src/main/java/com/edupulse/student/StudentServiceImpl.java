package com.edupulse.student;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class StudentServiceImpl implements StudentService {
    private final StudentRepository repository;

    public StudentServiceImpl(StudentRepository repository) {
        this.repository = repository;
    }

    @Override
    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    @Override
    public Student getStudentById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
    }

    @Override
    public Student createStudent(StudentRequest request) {
        Student student = new Student(request.name(), request.studentClass(), request.section(), request.email());
        return repository.save(student);
    }

    @Override
    public Student updateStudent(Long id, StudentRequest request) {
        Student student = getStudentById(id);
        student.update(request.name(), request.studentClass(), request.section(), request.email());
        return repository.save(student);
    }

    @Override
    public void deleteStudent(Long id) {
        repository.delete(getStudentById(id));
    }
}
