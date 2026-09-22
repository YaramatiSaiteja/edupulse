package com.edupulse.auth;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class SeedData {
    @Bean
    CommandLineRunner seedUsers(UserRepository users, PasswordEncoder encoder) {
        return args -> {
            if (users.count() == 0) {
                users.save(new User("admin", encoder.encode("admin123"), User.Role.ADMIN));
                users.save(new User("faculty", encoder.encode("faculty123"), User.Role.FACULTY));
            }
        };
    }
}