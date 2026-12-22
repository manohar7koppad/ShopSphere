package com.shopsphere.backend.seeder;

import com.shopsphere.backend.dto.ExternalProductDTO;
import com.shopsphere.backend.dto.ExternalProductResponseDTO;
import com.shopsphere.backend.entity.Category;
import com.shopsphere.backend.entity.Product;
import com.shopsphere.backend.repository.CategoryRepository;
import com.shopsphere.backend.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
@Profile("seed")
public class ProductSeeder implements CommandLineRunner {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductSeeder(ProductRepository productRepository, CategoryRepository categoryRepository){
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }
    @Override
    public void run(String... args){
        RestClient restClient = RestClient.create();

        ExternalProductResponseDTO response = restClient.get()
                .uri("https://dummyjson.com/products?limit=0")
                .retrieve()
                .body(ExternalProductResponseDTO.class);

        if (response == null || response.getProducts() == null) {
            return;
        }
        int importedCount=0;

        for(ExternalProductDTO external: response.getProducts()){
            String categoryName = mapCategory(external.getCategory());

            if(categoryName==null){
                continue;
            }

            Category category = categoryRepository
                    .findByName(categoryName)
                    .orElse(null);

            if(category==null){
                continue;
            }
            if(productRepository.countByCategoryId(category.getId()) >= 50){
                continue;
            }

            if (productRepository.existsByNameAndCategoryId(
                    external.getTitle(), category.getId())) {
                continue;
            }

            Product product = convertToEntity(external, category);

            productRepository.save(product);

            importedCount++;
        }
        System.out.println("Products imported: " + importedCount);
    }

    private String mapCategory(String externalCategory){
        return switch (externalCategory){
            case "mens-shirts" -> "Men's Fashion";

            case "womens-dresses", "tops" -> "Women's Fashion";

            case "mens-shoes", "womens-shoes" -> "Footwear";

            case "smartphones", "laptops", "tablets",
                 "mobile-accessories" -> "Electronics";

            case "mens-watches", "womens-watches" -> "Watches";

            case "womens-bags", "womens-jewellery",
                 "sunglasses" -> "Bags and Accessories";

            case "beauty", "fragrances",
                 "skin-care" -> "Beauty and Personal Care";

            case "furniture", "home-decoration",
                 "kitchen-accessories" -> "Home and Kitchen";

            case "sports-accessories" -> "Sports and Fitness";

            default -> null;
        };
    }

    private Product convertToEntity(ExternalProductDTO external, Category category){
        Product product = new Product();

        product.setName(external.getTitle());
        product.setDescription(external.getDescription());
        product.setPrice(
                external.getPrice()
                        .multiply(new BigDecimal("85"))
                        .setScale(2, RoundingMode.HALF_UP)
        );
        product.setStock(external.getStock());
        product.setImageUrl(external.getThumbnail());
        product.setCategory(category);

        return product;
    }


}
