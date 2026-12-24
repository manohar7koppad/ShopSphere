package com.shopsphere.backend.controller;

import com.shopsphere.backend.dto.LoginRequestDTO;
import com.shopsphere.backend.dto.LoginResponseDTO;
import com.shopsphere.backend.dto.RegisterRequestDTO;
import com.shopsphere.backend.dto.UserResponseDTO;
import com.shopsphere.backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService){
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponseDTO register(@Valid @RequestBody RegisterRequestDTO request){
        return authService.register(request);
    }

    @PostMapping("/login")
    public LoginResponseDTO login(@Valid @RequestBody LoginRequestDTO request) {

        return authService.login(request);
    }
}
