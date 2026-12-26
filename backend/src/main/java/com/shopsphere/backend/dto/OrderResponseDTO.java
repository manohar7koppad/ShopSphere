package com.shopsphere.backend.dto;

import com.shopsphere.backend.entity.OrderStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponseDTO {

    private Long id;
    private String customerEmail;
    private String recipientName;
    private String phone;
    private String shippingAddress;
    private BigDecimal totalPrice;
    private OrderStatus status;
    private Instant createdAt;
    private List<OrderItemResponseDTO> items;
}