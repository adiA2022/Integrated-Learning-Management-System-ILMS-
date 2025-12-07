package com.ilms;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class IlmsApplication {

    public static void main(String[] args) {
        SpringApplication.run(IlmsApplication.class, args);
    }

    @org.springframework.context.annotation.Bean
    public org.springframework.boot.CommandLineRunner initAdmin(com.ilms.service.UserService userService) {
        return args -> {
            if (userService.findByUsername("admin").isEmpty()) {
                com.ilms.model.User admin = new com.ilms.model.User("admin", "admin", "admin@ilms.com", "ADMIN");
                userService.registerUser(admin);
                System.out.println("Admin user created: admin / admin");
            }
        };
    }
}
