package com.shopsphere.backend.service;

import com.shopsphere.backend.dto.WishlistRequestDTO;
import com.shopsphere.backend.dto.WishlistResponseDTO;
import com.shopsphere.backend.entity.Product;
import com.shopsphere.backend.entity.User;
import com.shopsphere.backend.entity.WishlistItem;
import com.shopsphere.backend.exception.DuplicateResourceException;
import com.shopsphere.backend.repository.*;
import com.shopsphere.backend.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WishlistService {

    private final WishlistItemRepository wishlistItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public WishlistService(
            WishlistItemRepository wishlistItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {

        this.wishlistItemRepository = wishlistItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    private WishlistResponseDTO convertToResponse(WishlistItem item){
        Product product = item.getProduct();

        return new WishlistResponseDTO(
                item.getId(),
                product.getId(),
                product.getName(),
                product.getImageUrl(),
                product.getPrice(),
                product.getStock()
        );
    }

    public List<WishlistResponseDTO> getWishlist(String email){
        User user = getCurrentUser(email);

        return wishlistItemRepository.findByUserId(user.getId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional
    public WishlistResponseDTO addToWishlist(
            String email, WishlistRequestDTO request){
        User user = getCurrentUser(email);

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        if(wishlistItemRepository.existsByUserIdAndProductId(
                user.getId(),
                product.getId())){
            throw new DuplicateResourceException(
                    "Product already exists in wishlist");
        }

        WishlistItem item = new WishlistItem();
        item.setUser(user);
        item.setProduct(product);

        return convertToResponse(wishlistItemRepository.save(item));
    }

    @Transactional
    public void removeFromWishlist(String email, Long wishlistItemId) {

        User user = getCurrentUser(email);

        WishlistItem item = wishlistItemRepository
                .findByIdAndUserId(wishlistItemId, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Wishlist item not found"));

        wishlistItemRepository.delete(item);
    }
}