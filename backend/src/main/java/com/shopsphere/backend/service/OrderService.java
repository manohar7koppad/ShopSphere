package com.shopsphere.backend.service;

import com.shopsphere.backend.dto.CheckoutRequestDTO;
import com.shopsphere.backend.dto.OrderItemResponseDTO;
import com.shopsphere.backend.dto.OrderResponseDTO;
import com.shopsphere.backend.dto.OrderStatusUpdateDTO;
import com.shopsphere.backend.entity.*;
import com.shopsphere.backend.repository.*;
import com.shopsphere.backend.exception.ResourceNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class OrderService {

    private final CustomerOrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public OrderService(
            CustomerOrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {

        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    private User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    private OrderItemResponseDTO convertItemToResponse(OrderItem item) {

        BigDecimal subtotal = item.getUnitPrice()
                .multiply(BigDecimal.valueOf(item.getQuantity()));

        return new OrderItemResponseDTO(
                item.getProduct().getId(),
                item.getProductName(),
                item.getUnitPrice(),
                item.getQuantity(),
                subtotal
        );
    }

    private OrderResponseDTO convertToResponse(
            CustomerOrder order, List<OrderItem> orderItems) {

        List<OrderItemResponseDTO> items = orderItems.stream()
                .map(this::convertItemToResponse)
                .toList();

        return new OrderResponseDTO(
                order.getId(),
                order.getUser().getEmail(),
                order.getRecipientName(),
                order.getPhone(),
                order.getShippingAddress(),
                order.getTotalPrice(),
                order.getStatus(),
                order.getCreatedAt(),
                items
        );
    }

    @Transactional
    public OrderResponseDTO checkout(String email, CheckoutRequestDTO request) {

        User user = getCurrentUser(email);

        List<CartItem> cartItems = cartItemRepository
                .findByUserIdForUpdate(user.getId());

        if (cartItems.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Cart is empty");
        }

        CustomerOrder order = new CustomerOrder();
        order.setUser(user);
        order.setRecipientName(request.getRecipientName().trim());
        order.setPhone(request.getPhone());
        order.setShippingAddress(request.getShippingAddress().trim());
        order.setStatus(OrderStatus.PLACED);

        BigDecimal totalPrice = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();

        for (CartItem cartItem : cartItems) {

            Product product = productRepository
                    .findByIdForUpdate(cartItem.getProduct().getId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException("Product not found"));

            int quantity = cartItem.getQuantity();

            if (quantity > product.getStock()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Insufficient stock for " + product.getName());
            }

            OrderItem item = new OrderItem();
            item.setCustomerOrder(order);
            item.setProduct(product);
            item.setProductName(product.getName());
            item.setUnitPrice(product.getPrice());
            item.setQuantity(quantity);

            orderItems.add(item);

            totalPrice = totalPrice.add(
                    product.getPrice().multiply(BigDecimal.valueOf(quantity))
            );

            product.setStock(product.getStock() - quantity);
        }

        order.setTotalPrice(totalPrice);

        CustomerOrder savedOrder = orderRepository.save(order);

        List<OrderItem> savedItems =
                orderItemRepository.saveAll(orderItems);

        cartItemRepository.deleteAll(cartItems);

        return convertToResponse(savedOrder, savedItems);
    }

    @Transactional(readOnly = true)
    public List<OrderResponseDTO> getAllOrders() {

        return orderRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(order -> {
                    List<OrderItem> items = orderItemRepository
                            .findByCustomerOrderId(order.getId());

                    return convertToResponse(order, items);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OrderResponseDTO> getMyOrders(String email) {

        User user = getCurrentUser(email);

        return orderRepository
                .findByUser_IdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(order -> {
                    List<OrderItem> items = orderItemRepository
                            .findByCustomerOrderId(order.getId());

                    return convertToResponse(order, items);
                })
                .toList();
    }

    @Transactional
    public OrderResponseDTO updateOrderStatus(
            Long orderId, OrderStatusUpdateDTO request) {

        CustomerOrder order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order not found"));

        List<OrderItem> items = orderItemRepository
                .findByCustomerOrderId(orderId);

        OrderStatus newStatus = request.getStatus();

        if (order.getStatus() == newStatus) {
            return convertToResponse(order, items);
        }

        if (order.getStatus() != OrderStatus.PLACED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Order status cannot be changed");
        }

        if (newStatus == OrderStatus.CANCELLED) {

            items.sort(Comparator.comparing(item -> item.getProduct().getId()));

            for (OrderItem item : items) {

                Product product = productRepository
                        .findByIdForUpdate(item.getProduct().getId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException("Product not found"));

                product.setStock(
                        Math.addExact(product.getStock(), item.getQuantity()));
            }
        }

        order.setStatus(newStatus);

        return convertToResponse(order, items);
    }
}