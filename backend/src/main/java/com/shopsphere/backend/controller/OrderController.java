package com.shopsphere.backend.controller;

import com.shopsphere.backend.dto.*;
import com.shopsphere.backend.service.OrderService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/checkout")
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponseDTO checkout(
            Authentication auth,
            @Valid @RequestBody CheckoutRequestDTO request) {

        OrderResponseDTO response = orderService.checkout(auth.getName(), request);

        log.info("Order {} placed successfully", response.getId());

        return response;
    }

    @GetMapping("/my-orders")
    public List<OrderResponseDTO> getMyOrders(Authentication auth) {
        return orderService.getMyOrders(auth.getName());
    }

    @GetMapping
    public List<OrderResponseDTO> getAllOrders() {
        return orderService.getAllOrders();
    }

    @PatchMapping("/{id}/status")
    public OrderResponseDTO updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody OrderStatusUpdateDTO request) {

        return orderService.updateOrderStatus(id, request);
    }
}