package com.shopsphere.backend.service;

import com.shopsphere.backend.dto.CategoryRequestDTO;
import com.shopsphere.backend.entity.Category;
import com.shopsphere.backend.exception.DuplicateResourceException;
import com.shopsphere.backend.exception.ResourceNotFoundException;
import com.shopsphere.backend.repository.CategoryRepository;
import com.shopsphere.backend.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public CategoryService(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    public List<Category> getAllCategories(){
        return categoryRepository.findAll();
    }

    public Category createCategory(CategoryRequestDTO request) {

        if(categoryRepository.existsByName(request.getName())){
            throw new DuplicateResourceException("Category already exists");
        }

        Category category = new Category();

        category.setName(request.getName());
        category.setDescription(request.getDescription());

        return categoryRepository.save(category);
    }

    public Category getCategoryById(Long id){
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }

    public Category updateCategory(Long id, CategoryRequestDTO request) {

        Category existingCategory = getCategoryById(id);

        if(categoryRepository.existsByNameAndIdNot(request.getName(), id)){
            throw new DuplicateResourceException("Category already exists");
        }

        existingCategory.setName(request.getName());
        existingCategory.setDescription(request.getDescription());

        return categoryRepository.save(existingCategory);
    }

    public void deleteCategory(Long id){
        Category category = getCategoryById(id);
        if(productRepository.existsByCategoryId(id)){
            throw new DuplicateResourceException("Cannot delete because it contains products");
        }
        categoryRepository.delete(category);
    }
}