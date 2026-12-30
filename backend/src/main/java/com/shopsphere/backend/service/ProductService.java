package com.shopsphere.backend.service;

import com.shopsphere.backend.dto.ProductRequestDTO;
import com.shopsphere.backend.dto.ProductResponseDTO;
import com.shopsphere.backend.entity.Category;
import com.shopsphere.backend.entity.Product;
import com.shopsphere.backend.exception.ResourceNotFoundException;
import com.shopsphere.backend.repository.*;
import org.jspecify.annotations.NonNull;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ProductService {
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final CartItemRepository cartItemRepository;
    private final WishlistItemRepository wishlistItemRepository;
    private final OrderItemRepository orderItemRepository;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            CartItemRepository cartItemRepository,
            WishlistItemRepository wishlistItemRepository,
            OrderItemRepository orderItemRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.cartItemRepository = cartItemRepository;
        this.wishlistItemRepository = wishlistItemRepository;
        this.orderItemRepository = orderItemRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDTO> getAllProducts(){
        return productRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    public ProductResponseDTO convertToDTO(Product product){
        return new ProductResponseDTO(
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                product.getStock(),
                product.getImageUrl(),
                product.getCategory().getId(),
                product.getCategory().getName()
        );
    }

    @Transactional
    public ProductResponseDTO createProduct(ProductRequestDTO request){
        Category category = categoryRepository
                .findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        Product product = new Product();

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setStock(request.getStock());
        product.setImageUrl(request.getImageUrl());
        product.setCategory(category);

        Product savedProduct = productRepository.save(product);
        return convertToDTO(savedProduct);
    }

    @Transactional(readOnly = true)
    public ProductResponseDTO getProductById(Long id){
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        return convertToDTO(product);
    }

    @Transactional
    public ProductResponseDTO updateProduct(Long id, ProductRequestDTO request){
        Product product = productRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setStock(request.getStock());
        product.setImageUrl(request.getImageUrl());
        product.setCategory(category);

        Product updatedProduct = productRepository.save(product);

        return convertToDTO(updatedProduct);
    }

    @Transactional
    public void deleteProduct(Long id) {

        Product product = productRepository.findByIdForUpdate(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Product not found"));

        if (cartItemRepository.existsByProductId(id)
                || wishlistItemRepository.existsByProductId(id)
                || orderItemRepository.existsByProductId(id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Product is referenced by a cart, wishlist or order");
        }

        productRepository.delete(product);
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDTO> searchProducts(String keyword){
        return productRepository
                .findByNameContainingIgnoreCase(keyword)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDTO> getProductsByCategory(Long categoryId){
        return productRepository.findByCategoryId(categoryId)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDTO> getProductsByPriceRange(
            BigDecimal minPrice, BigDecimal maxPrice){
        if(minPrice.compareTo(maxPrice) > 0){
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Minimum price cannot exist maximum price"
            );
        }
        return productRepository
                .findByPriceBetween(minPrice, maxPrice)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDTO> getSortedProducts(String direction){
        if(!direction.equalsIgnoreCase("asc") &&
                !direction.equalsIgnoreCase("desc")){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid sorting direction");
        }

        Sort sort = direction.equalsIgnoreCase("asc")
                ? Sort.by("price").ascending()
                : Sort.by("price").descending();

        return productRepository.findAll(sort)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public Page<ProductResponseDTO> getPaginatedProducts(int page, int size){

        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid page number or page size");
        }
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").ascending());

        return productRepository.findAll(pageable)
                .map(this::convertToDTO);
    }

    @Transactional(readOnly = true)
    public Page<ProductResponseDTO> filterProducts(
            String keyword,
            Long categoryId,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            String direction,
            int page,
            int size){
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid page number or page size");
        }

        if (minPrice != null && maxPrice != null &&
                minPrice.compareTo(maxPrice) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Minimum price cannot exceed maximum price");
        }

        Sort sort;

        if ("default".equalsIgnoreCase(direction)) {
            sort = Sort.by("id").ascending();

        } else if ("asc".equalsIgnoreCase(direction)) {
            sort = Sort.by("price").ascending()
                    .and(Sort.by("id").ascending());

        } else if ("desc".equalsIgnoreCase(direction)) {
            sort = Sort.by("price").descending()
                    .and(Sort.by("id").ascending());

        } else {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid sorting direction");
        }

        Pageable pageable = PageRequest.of(page, size, sort);

        return productRepository.filterProducts(
                        keyword, categoryId, minPrice, maxPrice, pageable)
                .map(this::convertToDTO);
    }


}
