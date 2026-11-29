package com.edupulse.auth;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true)
    private String username;
    @Column(nullable = false)
    private String password;
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private Role role;
    @Column(name = "student_id", unique = true)
    private Long studentId;
    @Column(name = "external_credentials", nullable = false, columnDefinition = "boolean default false")
    private boolean externalCredentials;

    protected User() {
    }

    public User(String username, String password, Role role) {
        this(username, password, role, null, false);
    }

    public User(String username, String password, Role role, Long studentId) {
        this(username, password, role, studentId, false);
    }

    public User(String username, String password, Role role, Long studentId, boolean externalCredentials) {
        this.username = username;
        this.password = password;
        this.role = role;
        this.studentId = studentId;
        this.externalCredentials = externalCredentials;
    }

    public Long getId() { return id; }
    public String getUsername() { return username; }
    public String getPassword() { return password; }
    public String getRole() { return role.name(); }
    public Long getStudentId() { return studentId; }
    public boolean hasExternalCredentials() { return externalCredentials; }

    public enum Role {
        ADMIN,
        FACULTY,
        STUDENT
    }
}