
package com.ecommerceapp.store.services;

import com.ecommerceapp.store.dtos.AuthRequest;
import com.ecommerceapp.store.dtos.AuthResponse;
import com.ecommerceapp.store.dtos.UserDto;
import com.ecommerceapp.store.entities.Role;
import com.ecommerceapp.store.entities.User;
import com.ecommerceapp.store.mappers.UserMapper;

import com.ecommerceapp.store.repositories.UserRepository;
import com.ecommerceapp.store.security.JwtUtil;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;

    // Retained from your existing mapper implementation
    private final UserMapper userMapper;

    public UserService(
            UserRepository userRepository,
            JwtUtil jwtUtil,
            PasswordEncoder passwordEncoder, UserMapper userMapper
    ) {
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
        this.passwordEncoder = passwordEncoder;
        this.userMapper = userMapper;
    }

    // REGISTER
    public AuthResponse register(AuthRequest request) {

        System.out.println("1. Registration started");

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email already exists"
            );
        }

        System.out.println("2. Email check passed");

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.USER);

        System.out.println("3. User created");

        user = userRepository.save(user);

        System.out.println("4. User saved");

        String token = jwtUtil.generateToken(user.getEmail());

        System.out.println("5. JWT generated");

        UserDto userDto = userMapper.toDto(user);

        System.out.println("6. DTO mapped");

        return new AuthResponse(token, userDto);
    }

    // LOGIN
    public AuthResponse login(AuthRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "Invalid email or password"
                        )
                );

        // Verify raw password against BCrypt hash
        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid email or password"
            );
        }

        String token = jwtUtil.generateToken(user.getEmail());

        return new AuthResponse(token, userMapper.toDto(user));
    }
}
