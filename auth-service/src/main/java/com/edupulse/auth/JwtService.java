package com.edupulse.auth;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
    private final Key key;
    private final long expiration;

    public JwtService(@Value("${security.jwt.secret}") String secret, @Value("${security.jwt.expiration-ms}") long expiration) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expiration = expiration;
    }

    public String createToken(User user) {
        Date now = new Date();
        var token = Jwts.builder()
                .subject(user.getUsername())
                .claim("roles", java.util.List.of(user.getRole()))
                .issuedAt(now)
                .expiration(new Date(now.getTime() + expiration));
        if (User.Role.STUDENT.name().equals(user.getRole()) && user.getStudentId() != null) {
            token.claim("studentId", user.getStudentId());
        }
        return token.signWith(key).compact();
    }
}