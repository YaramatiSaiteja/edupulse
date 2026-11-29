package com.edupulse.student;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class StudentServiceImpl implements StudentService {
    private final StudentRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final AuthAccountClient authAccountClient;

    public StudentServiceImpl(
            StudentRepository repository,
            PasswordEncoder passwordEncoder,
            AuthAccountClient authAccountClient) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.authAccountClient = authAccountClient;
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
    @Transactional
    public CreatedStudent createStudent(StudentRequest request, String accessToken) {
        String username = request.username().trim();
        if (repository.existsByUsername(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists in the student roster");
        }

        Student student = new Student(
                request.name().trim(),
                request.rollNumber().trim(),
                request.department().trim(),
                request.year(),
                username);
        Student saved = repository.saveAndFlush(student);
        Long facultyId = authAccountClient.reserveStudentAccount(username, saved.getId(), accessToken);
        saved.assignFacultyId(facultyId);
        return new CreatedStudent(repository.save(saved));
    }

    @Override
    @Transactional
    public Student updateStudent(Long id, StudentRequest request) {
        Student student = getStudentById(id);
        student.update(
                request.name().trim(),
                request.rollNumber().trim(),
                request.department().trim(),
                request.year());
        return repository.save(student);
    }

    @Override
    @Transactional
    public Student updateStudentProfile(Long id, String name, String email) {
        Student student = getStudentById(id);
        student.updateProfile(name, email);
        return repository.save(student);
    }

    @Override
    @Transactional
    public void deleteStudent(Long id, String accessToken) {
        Student student = getStudentById(id);
        authAccountClient.deleteStudentAccount(id, accessToken);
        repository.delete(student);
    }

    @Override
    @Transactional
    public Student activateAccount(String username, String password) {
        if (username == null || username.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid username. Please contact your faculty.");
        }
        if (password == null || password.length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must contain at least 6 characters.");
        }

        Student student = repository.findByUsernameForUpdate(username.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid username. Please contact your faculty."));
        if (student.isActivated()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This student account is already activated.");
        }

        student.activate(passwordEncoder.encode(password));
        return repository.save(student);
    }

    @Override
    public StudentAuthentication authenticate(String username, String password) {
        Student student = username == null
                ? null
                : repository.findByUsername(username.trim()).orElse(null);
        if (student == null || !student.isActivated() || password == null
                || !passwordEncoder.matches(password, student.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password.");
        }
        return new StudentAuthentication(student.getId());
    }
}
