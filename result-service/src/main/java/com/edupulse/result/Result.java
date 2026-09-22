package com.edupulse.result;

import jakarta.persistence.*;

@Entity
@Table(name = "results", uniqueConstraints = @UniqueConstraint(columnNames = { "student_id", "subject" }))
public class Result {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "student_id", nullable = false)
    private Long studentId;
    @Column(nullable = false)
    private String subject;
    @Column(nullable = false)
    private Double marks;
    @Column(nullable = false)
    private String grade;

    protected Result() {
    }

    public Result(Long studentId, String subject, Double marks) {
        this.studentId = studentId;
        this.subject = subject;
        this.marks = marks;
        this.grade = gradeFor(marks);
    }

    public Long getId() { return id; }
    public Long getStudentId() { return studentId; }
    public String getSubject() { return subject; }
    public Double getMarks() { return marks; }
    public String getGrade() { return grade; }

    public void update(Long studentId, String subject, Double marks) {
        this.studentId = studentId;
        this.subject = subject;
        this.marks = marks;
        this.grade = gradeFor(marks);
    }

    public static String gradeFor(double marks) {
        if (marks >= 90) return "A+";
        if (marks >= 80) return "A";
        if (marks >= 70) return "B";
        if (marks >= 60) return "C";
        if (marks >= 50) return "D";
        return "F";
    }

    public static ResultSummary summarize(java.util.List<Result> results) {
        double total = results.stream().mapToDouble(Result::getMarks).sum();
        double average = results.isEmpty() ? 0 : total / results.size();
        double percentage = results.isEmpty() ? 0 : average;
        String grade = gradeFor(average);
        boolean pass = average >= 50;
        return new ResultSummary(total, average, percentage, grade, pass);
    }

    public record ResultSummary(double totalMarks, double average, double percentage, String grade, boolean pass) {
    }
}