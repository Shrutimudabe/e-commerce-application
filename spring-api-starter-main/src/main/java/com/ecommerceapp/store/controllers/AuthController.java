
package com.ecommerceapp.store.controllers;

import com.ecommerceapp.store.dtos.AuthRequest;
import com.ecommerceapp.store.dtos.AuthResponse;
import com.ecommerceapp.store.services.UserService;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid
            @RequestBody AuthRequest request
    ) {
        return ResponseEntity.ok(userService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
           @Valid @RequestBody AuthRequest request
    ) {
        return ResponseEntity.ok(userService.login(request));
    }
}
