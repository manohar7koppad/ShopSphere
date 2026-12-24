package com.shopsphere.backend.seeder;

import com.shopsphere.backend.dto.ExternalProductDTO;
import com.shopsphere.backend.dto.ExternalProductResponseDTO;
import com.shopsphere.backend.entity.Category;
import com.shopsphere.backend.entity.Product;
import com.shopsphere.backend.repository.CategoryRepository;
import com.shopsphere.backend.repository.ProductRepository;
import org.springframework.context.annotation.Profile;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

import java.io.InputStream;

@Component
@Profile("seed-extra")
public class SupplementalProductSeeder implements CommandLineRunner{
    private final JsonMapper jsonMapper;
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public SupplementalProductSeeder (JsonMapper jsonMapper, ProductRepository productRepository,
                                      CategoryRepository categoryRepository) {
        this.jsonMapper = jsonMapper;
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void run(String... args) throws Exception {

        try (InputStream input = new ClassPathResource(
                "supplemental-products.json").getInputStream()) {

            ExternalProductResponseDTO response = jsonMapper.readValue(
                    input, ExternalProductResponseDTO.class);

            int importedCount = 0;
            long existingCount = productRepository.count();

            for (ExternalProductDTO external : response.getProducts()) {

                if (existingCount + importedCount >= 300) {
                    break;
                }

                Category category = categoryRepository
                        .findByName(external.getCategory())
                        .orElseThrow(() -> new RuntimeException(
                                "Category not found: " + external.getCategory()));

                if (productRepository.existsByNameAndCategoryId(
                        external.getTitle(), category.getId())) {
                    continue;
                }

                Product product = new Product();

                product.setName(external.getTitle());
                product.setDescription(external.getDescription());
                product.setPrice(external.getPrice());
                product.setStock(external.getStock());
                product.setImageUrl(external.getThumbnail());
                product.setCategory(category);

                productRepository.save(product);

                importedCount++;
            }

            System.out.println("Supplemental products imported: "
                    + importedCount);
        }
    }
}
