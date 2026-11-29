package com.edupulse.student;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

@Component
public class AuthAccountClient {
    private final RestClient client;

    public AuthAccountClient(
            @org.springframework.cloud.client.loadbalancer.LoadBalanced RestClient.Builder builder,
            @Value("${services.auth-url}") String serviceUrl) {
        this.client = builder.baseUrl(serviceUrl).build();
    }

    public Long reserveStudentAccount(String username, Long studentId, String accessToken) {
        try {
            ReservationResponse response = client.post()
                    .uri("/api/auth/student-accounts")
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                    .body(new ReservationRequest(username, studentId))
                    .retrieve()
                    .body(ReservationResponse.class);
            if (response == null || response.facultyId() == null) {
                throw new ResponseStatusException(
                        HttpStatus.SERVICE_UNAVAILABLE, "Student account could not be reserved");
            }
            return response.facultyId();
        } catch (HttpClientErrorException ex) {
            if (ex.getStatusCode() == HttpStatus.CONFLICT) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists in the system");
            }
            if (ex.getStatusCode() == HttpStatus.UNAUTHORIZED || ex.getStatusCode() == HttpStatus.FORBIDDEN) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "Faculty authentication expired. Sign in again and retry.");
            }
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Student username could not be reserved");
        } catch (RestClientException ex) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "Authentication service is unavailable", ex);
        }
    }

    public void deleteStudentAccount(Long studentId, String accessToken) {
        try {
            client.delete()
                    .uri("/api/auth/student-accounts/{studentId}", studentId)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                    .retrieve()
                    .toBodilessEntity();
        } catch (HttpClientErrorException ex) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "Student account could not be removed from authentication");
        } catch (RestClientException ex) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "Authentication service is unavailable", ex);
        }
    }

    private record ReservationRequest(String username, Long studentId) {}
    private record ReservationResponse(Long facultyId) {}
}
