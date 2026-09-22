package com.edupulse.attendance;

import java.util.List;

public interface AttendanceService {
    List<Attendance> getAllAttendance();
    Attendance getAttendanceById(Long id);
    List<Attendance> getAttendanceByStudentId(Long studentId);
    Attendance createAttendance(AttendanceRequest request);
    Attendance updateAttendance(Long id, AttendanceRequest request);
    void deleteAttendance(Long id);
}
