package com.edupulse.student;

import java.util.List;

public interface StudentService {
    List<Student> getAllStudents();
    Student getStudentById(Long id);
    CreatedStudent createStudent(StudentRequest request, String accessToken);
    Student updateStudent(Long id, StudentRequest request);
    Student updateStudentProfile(Long id, String name, String email);
    void deleteStudent(Long id, String accessToken);
    Student activateAccount(String username, String password);
    StudentAuthentication authenticate(String username, String password);

    record CreatedStudent(Student student) {}
    record StudentAuthentication(Long studentId) {}
}
