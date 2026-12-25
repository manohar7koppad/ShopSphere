package com.shopsphere.backend.controller;

import com.shopsphere.backend.dto.CartItemRequestDTO;
import com.shopsphere.backend.dto.CartItemResponseDTO;
import com.shopsphere.backend.dto.CartQuantityUpdateDTO;
import com.shopsphere.backend.dto.CartResponseDTO;
import com.shopsphere.backend.service.CartService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public CartResponseDTO getCart(Authentication auth){
        return cartService.getCart(auth.getName());
    }

    @PostMapping("/items")
    public CartItemResponseDTO addToCart(
            Authentication auth, @Valid @RequestBody CartItemRequestDTO request){
        return cartService.addToCart(auth.getName(), request);
    }

    @PutMapping("/items/{id}")
    public CartItemResponseDTO updateQuantity(
            Authentication auth, @PathVariable Long id,
            @Valid @RequestBody CartQuantityUpdateDTO request){
        return cartService.updateQuantity(auth.getName(), id, request);
    }

    @DeleteMapping("/items/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeItem(Authentication auth, @PathVariable Long id){
        cartService.removeItem(auth.getName(), id);
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void clearCart(Authentication auth){
        cartService.clearCart(auth.getName());
    }
}
