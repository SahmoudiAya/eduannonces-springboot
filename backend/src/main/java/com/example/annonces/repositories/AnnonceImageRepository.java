package com.example.annonces.repositories;

import com.example.annonces.entities.AnnonceImage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AnnonceImageRepository extends JpaRepository<AnnonceImage, Long> {

    List<AnnonceImage> findByAnnonceId(Long annonceId);
}