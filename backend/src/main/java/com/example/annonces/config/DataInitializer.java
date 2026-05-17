package com.example.annonces.config;

import com.example.annonces.entities.Category;
import com.example.annonces.repositories.CategoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initCategories(CategoryRepository categoryRepository) {
        return args -> {
            addCategoryIfNotExists(categoryRepository, "Logement");
            addCategoryIfNotExists(categoryRepository, "Livres");
            addCategoryIfNotExists(categoryRepository, "Services");
            addCategoryIfNotExists(categoryRepository, "Covoiturage");
            addCategoryIfNotExists(categoryRepository, "Autres");
        };
    }

    private void addCategoryIfNotExists(CategoryRepository categoryRepository, String name) {
        if (categoryRepository.findByName(name).isEmpty()) {
            categoryRepository.save(new Category(name));
        }
    }
}