package com.edupulse.attendance;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AttendanceServiceImpl implements AttendanceService {
    private final AttendanceRepository repository;
    private final StudentClient students;

    public AttendanceServiceImpl(AttendanceRepository repository, StudentClient students) {
        this.repository = repository;
        this.students = students;
    }

    @Override
    public List<Attendance> getAllAttendance() {
        return repository.findAll();
    }

    @Override
    public Attendance getAttendanceById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Attendance record not found"));
    }

    @Override
    public List<Attendance> getAttendanceByStudentId(Long studentId) {
        return repository.findByStudentId(studentId);
    }

    @Override
    public Attendance createAttendance(AttendanceRequest request) {
        if (!students.exists(request.studentId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found");
        }
        Attendance attendance = new Attendance(request.studentId(), request.date(), request.status());
        return repository.save(attendance);
    }

    @Override
    public Attendance updateAttendance(Long id, AttendanceRequest request) {
        Attendance attendance = getAttendanceById(id);
        if (!students.exists(request.studentId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found");
        }
        attendance.update(request.studentId(), request.date(), request.status());
        return repository.save(attendance);
    }

    @Override
    public void deleteAttendance(Long id) {
        repository.delete(getAttendanceById(id));
    }
}
