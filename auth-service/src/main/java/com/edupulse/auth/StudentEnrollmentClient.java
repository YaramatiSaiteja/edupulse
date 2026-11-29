package com.edupulse.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

@Component
public class StudentEnrollmentClient {
    private final RestClient client;

    public StudentEnrollmentClient(
            @org.springframework.cloud.client.loadbalancer.LoadBalanced RestClient.Builder builder,
            @Value("${services.student-url}") String serviceUrl) {
        this.client = builder.baseUrl(serviceUrl).build();
    }

    public void activateStudent(String username, String password) {
        try {
            client.post()
                    .uri("/api/students/accounts/activate")
                    .body(new StudentPasswordRequest(username, password))
                    .retrieve()
                    .toBodilessEntity();
        } catch (HttpClientErrorException ex) {
            if (ex.getStatusCode().value() == HttpStatus.CONFLICT.value()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "This student account is already activated.");
            }
            if (ex.getStatusCode().value() == HttpStatus.BAD_REQUEST.value()
                    || ex.getStatusCode().value() == HttpStatus.NOT_FOUND.value()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid username. Please contact your faculty.");
            }
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Student account could not be activated.");
        } catch (RestClientException ex) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "Student service is unavailable", ex);
        }
    }

    public StudentAuthentication authenticateStudent(String username, String password) {
        try {
            StudentAuthentication result = client.post()
                    .uri("/api/students/accounts/authenticate")
                    .body(new StudentPasswordRequest(username, password))
                    .retrieve()
                    .body(StudentAuthentication.class);
            if (result == null || result.studentId() == null) {
                throw new ResponseStatusException(
                        HttpStatus.SERVICE_UNAVAILABLE, "Student authentication could not be verified");
            }
            return result;
        } catch (HttpClientErrorException ex) {
            if (ex.getStatusCode().value() == HttpStatus.UNAUTHORIZED.value()
                    || ex.getStatusCode().value() == HttpStatus.NOT_FOUND.value()) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password.");
            }
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password.");
        } catch (RestClientException ex) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "Student service is unavailable", ex);
        }
    }

    private record StudentPasswordRequest(String username, String password) {}

    public record StudentAuthentication(Long studentId) {}
}
