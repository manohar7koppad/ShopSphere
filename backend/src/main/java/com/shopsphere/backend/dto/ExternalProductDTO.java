package com.shopsphere.backend.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class ExternalProductDTO {
    private Long id;
    private String title;
    private String description;
    private BigDecimal price;
    private Integer stock;
    private String category;
    private String thumbnail;
}
