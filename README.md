# EduPulse Academy Platform

Spring Boot microservices backend for student profiles, attendance, and academic results.

## Services

| Service | Port | Responsibility |
| --- | ---: | --- |
| Eureka Server | 8761 | Service registration and discovery |
| API Gateway | 8080 | Load-balanced routing and edge entry point |
| Auth Service | 8081 | User login and JWT issuance |
| Student Service | 8082 | Student profile CRUD |
| Attendance Service | 8083 | Daily attendance and summaries |
| Result Service | 8084 | Marks and grade calculation |

All domain services use the PostgreSQL `edupulse` schema. The default development users are `admin/admin123` and `faculty/faculty123`.

## Run locally

1. Install Java 21, Maven, and PostgreSQL 13 or newer.
2. Start PostgreSQL and follow [DATABASE_SETUP.md](DATABASE_SETUP.md) to set the password in the service property files.
3. Import the projects into Spring Tool Suite and run them as Spring Boot applications using [STS_SETUP.md](STS_SETUP.md).

Login with `POST http://localhost:8080/api/auth/login` and send the returned token as `Authorization: Bearer <token>`.

Example endpoints: `/api/students`, `/api/attendance`, and `/api/results`.