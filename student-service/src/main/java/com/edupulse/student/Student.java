package com.edupulse.student;

import jakarta.persistence.*;

@Entity
@Table(name = "students")
public class Student {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private String name;
    @Column(name = "class_name", nullable = false) private String studentClass;
    @Column(nullable = false) private String section;
    @Column(unique = true) private String email;

    protected Student() {
    }

    public Student(String name, String studentClass, String section, String email) {
        this.name = name;
        this.studentClass = studentClass;
        this.section = section;
        this.email = email;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getStudentClass() { return studentClass; }
    public String getSection() { return section; }
    public String getEmail() { return email; }

    public void update(String name, String studentClass, String section, String email) {
        this.name = name;
        this.studentClass = studentClass;
        this.section = section;
        this.email = email;
    }
}