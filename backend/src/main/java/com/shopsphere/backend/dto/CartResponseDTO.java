package com.shopsphere.backend.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CartResponseDTO {

    private List<CartItemResponseDTO> items;
    private Integer totalItems;
    private BigDecimal totalPrice;
}