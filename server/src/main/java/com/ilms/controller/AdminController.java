package com.ilms.controller;

import com.ilms.model.User;
import com.ilms.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private UserService userService;

    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userService.findAll();
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/users/{id}")
    public org.springframework.http.ResponseEntity<?> deleteUser(
            @org.springframework.web.bind.annotation.PathVariable Long id) {
        userService.deleteUser(id);
        return org.springframework.http.ResponseEntity.ok().build();
    }
}
