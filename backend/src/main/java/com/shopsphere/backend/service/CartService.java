package com.shopsphere.backend.service;

import com.shopsphere.backend.dto.CartItemRequestDTO;
import com.shopsphere.backend.dto.CartItemResponseDTO;
import com.shopsphere.backend.dto.CartQuantityUpdateDTO;
import com.shopsphere.backend.dto.CartResponseDTO;
import com.shopsphere.backend.entity.CartItem;
import com.shopsphere.backend.entity.Product;
import com.shopsphere.backend.entity.User;
import com.shopsphere.backend.exception.ResourceNotFoundException;
import com.shopsphere.backend.repository.CartItemRepository;
import com.shopsphere.backend.repository.ProductRepository;
import com.shopsphere.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CartService {
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartService(CartItemRepository cartItemRepository,
                       ProductRepository productRepository,
                       UserRepository userRepository) {

        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    private CartItemResponseDTO convertToResponse(CartItem cartItem) {

        Product product = cartItem.getProduct();

        BigDecimal subtotal = product.getPrice()
                .multiply(BigDecimal.valueOf(cartItem.getQuantity()));

        return new CartItemResponseDTO(
                cartItem.getId(),
                product.getId(),
                product.getName(),
                product.getImageUrl(),
                product.getPrice(),
                cartItem.getQuantity(),
                subtotal
        );
    }

    @Transactional(readOnly = true)
    public CartResponseDTO getCart(String email) {

        User user = getCurrentUser(email);

        List<CartItemResponseDTO> items = cartItemRepository
                .findByUserId(user.getId())
                .stream()
                .map(this::convertToResponse)
                .toList();

        int totalItems = items.stream()
                .mapToInt(CartItemResponseDTO::getQuantity)
                .sum();

        BigDecimal totalPrice = items.stream()
                .map(CartItemResponseDTO::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new CartResponseDTO(items, totalItems, totalPrice);
    }

    @Transactional
    public CartItemResponseDTO addToCart(
            String email, CartItemRequestDTO request) {

        User user = getCurrentUser(email);

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Product not found"));

        CartItem cartItem = cartItemRepository
                .findByUserIdAndProductId(user.getId(), product.getId())
                .orElseGet(() -> {
                    CartItem newItem = new CartItem();
                    newItem.setUser(user);
                    newItem.setProduct(product);
                    newItem.setQuantity(0);
                    return newItem;
                });

        long newQuantity = (long) cartItem.getQuantity()
                + request.getQuantity();

        if (newQuantity > product.getStock()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Insufficient stock");
        }

        cartItem.setQuantity((int) newQuantity);

        return convertToResponse(cartItemRepository.save(cartItem));
    }

    @Transactional
    public CartItemResponseDTO updateQuantity(
            String email, Long cartItemId,
            CartQuantityUpdateDTO request) {

        User user = getCurrentUser(email);

        CartItem cartItem = cartItemRepository
                .findByIdAndUserId(cartItemId, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Cart item not found"));

        if (request.getQuantity() > cartItem.getProduct().getStock()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Insufficient stock");
        }

        cartItem.setQuantity(request.getQuantity());

        return convertToResponse(cartItemRepository.save(cartItem));
    }

    @Transactional
    public void removeItem(String email, Long cartItemId) {

        User user = getCurrentUser(email);

        CartItem cartItem = cartItemRepository
                .findByIdAndUserId(cartItemId, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Cart item not found"));

        cartItemRepository.delete(cartItem);
    }

    @Transactional
    public void clearCart(String email) {

        User user = getCurrentUser(email);

        cartItemRepository.deleteByUserId(user.getId());
    }


}
