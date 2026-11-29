package com.edupulse.student;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
        name = "students",
        uniqueConstraints = @UniqueConstraint(name = "uk_students_username", columnNames = "username"))
public class Student {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(name = "class_name", nullable = false)
    private String studentClass;

    @Column(nullable = false)
    private String section;

    @Column(unique = true)
    private String email;

    @Column(name = "roll_number")
    private String rollNumber;

    private String department;

    @Column(name = "study_year")
    private Integer year;

    @Column
    private String username;

    @JsonIgnore
    @Column(name = "password")
    private String password;

    @Column(name = "is_activated", nullable = false)
    private boolean activated;

    @Column(name = "account_claimed_at")
    private Instant accountClaimedAt;

    @Column(name = "faculty_id")
    private Long facultyId;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", length = 20)
    private Role role = Role.STUDENT;

    protected Student() {
    }

    public Student(
            String name,
            String rollNumber,
            String department,
            Integer year,
            String username) {
        this.name = name;
        this.rollNumber = rollNumber;
        this.department = department;
        this.year = year;
        this.username = username;
        this.studentClass = department;
        this.section = String.valueOf(year);
        this.role = Role.STUDENT;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getStudentClass() { return department != null ? department : studentClass; }
    public String getSection() { return year != null ? String.valueOf(year) : section; }
    public String getEmail() { return email; }
    public String getRollNumber() { return rollNumber; }
    public String getDepartment() { return department; }
    public Integer getYear() { return year; }
    public String getUsername() { return username; }
    public Long getFacultyId() { return facultyId; }
    public Role getRole() { return role; }

    @JsonProperty("isActivated")
    public boolean getIsActivated() { return activated || accountClaimedAt != null; }

    boolean isActivated() { return activated || accountClaimedAt != null; }
    String getPasswordHash() { return password; }

    public void update(String name, String rollNumber, String department, Integer year) {
        this.name = name;
        this.rollNumber = rollNumber;
        this.department = department;
        this.year = year;
        this.studentClass = department;
        this.section = String.valueOf(year);
    }

    public void updateProfile(String name, String email) {
        if (name != null && !name.isBlank()) {
            this.name = name.trim();
        }
        if (email != null) {
            this.email = email.trim().isBlank() ? null : email.trim();
        }
    }

    public void activate(String encodedPassword) {
        this.password = encodedPassword;
        this.activated = true;
        this.accountClaimedAt = Instant.now();
    }

    public void assignFacultyId(Long facultyId) {
        this.facultyId = facultyId;
    }

    public enum Role {
        STUDENT
    }
}
