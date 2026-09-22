package com.edupulse.attendance;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "attendance", uniqueConstraints = @UniqueConstraint(columnNames = { "student_id", "attendance_date" }))
public class Attendance {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "student_id", nullable = false)
    private Long studentId;
    @Column(name = "attendance_date", nullable = false)
    private LocalDate date;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    protected Attendance() {
    }

    public Attendance(Long studentId, LocalDate date, Status status) {
        this.studentId = studentId;
        this.date = date;
        this.status = status;
    }

    public Long getId() { return id; }
    public Long getStudentId() { return studentId; }
    public LocalDate getDate() { return date; }
    public Status getStatus() { return status; }

    public void update(Long studentId, LocalDate date, Status status) {
        this.studentId = studentId;
        this.date = date;
        this.status = status;
    }

    public enum Status {
        PRESENT, ABSENT, LATE, EXCUSED
    }
}