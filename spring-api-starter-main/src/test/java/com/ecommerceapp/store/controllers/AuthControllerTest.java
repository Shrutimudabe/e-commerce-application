
package com.ecommerceapp.store.controllers;

import com.ecommerceapp.store.dtos.AuthRequest;
import com.ecommerceapp.store.dtos.AuthResponse;
import com.ecommerceapp.store.dtos.UserDto;
import com.ecommerceapp.store.entities.Role;
import com.ecommerceapp.store.security.CustomUserDetailsService;
import com.ecommerceapp.store.security.JwtUtil;
import com.ecommerceapp.store.services.UserService;

import com.fasterxml.jackson.databind.ObjectMapper;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AuthController.class)
@AutoConfigureMockMvc(addFilters = false)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private UserService userService;

    @MockitoBean
    private JwtUtil jwtUtil;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    // Common test response
    private AuthResponse createAuthResponse() {

        UserDto userDto = new UserDto(
                1L,
                "Test User",
                "test@example.com",
                Role.USER,
                LocalDateTime.of(2026, 11, 23, 10, 30)
        );

        return new AuthResponse(
                "mock-jwt-token",
                userDto
        );
    }

    // Helper method for valid registration request
    private AuthRequest createRegisterRequest() {

        AuthRequest request = new AuthRequest();
        request.setName("Test User");
        request.setEmail("test@example.com");
        request.setPassword("password123");

        return request;
    }

    // Helper method for valid login request
    private AuthRequest createLoginRequest() {

        AuthRequest request = new AuthRequest();
        request.setEmail("test@example.com");
        request.setPassword("password123");

        return request;
    }

    // 1. SUCCESSFUL REGISTRATION
    @Test
    void register_ShouldReturnAuthResponse() throws Exception {

        AuthRequest request = createRegisterRequest();

        when(userService.register(any(AuthRequest.class)))
                .thenReturn(createAuthResponse());

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("mock-jwt-token"))
                .andExpect(jsonPath("$.user.id").value(1))
                .andExpect(jsonPath("$.user.name").value("Test User"))
                .andExpect(jsonPath("$.user.email").value("test@example.com"))
                .andExpect(jsonPath("$.user.role").value("USER"));

        verify(userService, times(1)).register(any(AuthRequest.class));
    }

    // 2. SUCCESSFUL LOGIN
    @Test
    void login_ShouldReturnAuthResponse() throws Exception {

        AuthRequest request = createLoginRequest();

        when(userService.login(any(AuthRequest.class)))
                .thenReturn(createAuthResponse());

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("mock-jwt-token"))
                .andExpect(jsonPath("$.user.id").value(1))
                .andExpect(jsonPath("$.user.email").value("test@example.com"));

        verify(userService, times(1)).login(any(AuthRequest.class));
    }

    // 3. DUPLICATE EMAIL REGISTRATION
    @Test
    void register_WithExistingEmail_ShouldReturnConflict()
            throws Exception {

        AuthRequest request = createRegisterRequest();

        when(userService.register(any(AuthRequest.class)))
                .thenThrow(new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Email already exists"
                ));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict());

        verify(userService, times(1)).register(any(AuthRequest.class));
    }

    // 4. INVALID LOGIN CREDENTIALS
    @Test
    void login_WithInvalidCredentials_ShouldReturnUnauthorized()
            throws Exception {

        AuthRequest request = createLoginRequest();
        request.setPassword("wrongpassword");

        when(userService.login(any(AuthRequest.class)))
                .thenThrow(new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Invalid email or password"
                ));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());

        verify(userService, times(1)).login(any(AuthRequest.class));
    }

    // 5. INVALID EMAIL VALIDATION
    @Test
    void login_WithInvalidEmail_ShouldReturnBadRequest()
            throws Exception {

        AuthRequest request = createLoginRequest();
        request.setEmail("invalid-email");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());

        verify(userService, never()).login(any(AuthRequest.class));
    }
}
