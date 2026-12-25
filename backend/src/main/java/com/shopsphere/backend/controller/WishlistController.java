package com.shopsphere.backend.controller;

import com.shopsphere.backend.dto.WishlistRequestDTO;
import com.shopsphere.backend.dto.WishlistResponseDTO;
import com.shopsphere.backend.service.WishlistService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {
    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    public List<WishlistResponseDTO> getWishlist(Authentication auth){
        return wishlistService.getWishlist(auth.getName());
    }

    @PostMapping("/items")
    @ResponseStatus(HttpStatus.CREATED)
    public WishlistResponseDTO addToWishlist(
            Authentication auth,
            @Valid @RequestBody WishlistRequestDTO request){
        return wishlistService.addToWishlist(auth.getName(), request);
    }

    @DeleteMapping("/items/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeFromWishlist(
            Authentication auth, @PathVariable Long id){
        wishlistService.removeFromWishlist(auth.getName(), id);
    }
}
