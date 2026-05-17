package com.example.annonces.repositories;

import com.example.annonces.entities.Annonce;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AnnonceRepository extends JpaRepository<Annonce, Long> {

    List<Annonce> findByTitleContainingIgnoreCase(String keyword);

    List<Annonce> findByCategoryId(Long categoryId);

    List<Annonce> findByUserId(Long userId);

    List<Annonce> findByStatus(String status);
}