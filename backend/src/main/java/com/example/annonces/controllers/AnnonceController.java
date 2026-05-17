package com.example.annonces.controllers;

import com.example.annonces.dto.AnnonceRequest;
import com.example.annonces.entities.Annonce;
import com.example.annonces.entities.Category;
import com.example.annonces.entities.User;
import com.example.annonces.repositories.AnnonceRepository;
import com.example.annonces.repositories.CategoryRepository;
import com.example.annonces.repositories.UserRepository;
import com.example.annonces.services.JwtService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/annonces")
public class AnnonceController {

    private final AnnonceRepository annonceRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final JwtService jwtService;

    public AnnonceController(
            AnnonceRepository annonceRepository,
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            JwtService jwtService
    ) {
        this.annonceRepository = annonceRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.jwtService = jwtService;
    }

    @GetMapping
    public List<Annonce> getAllAnnonces() {
        return annonceRepository.findAll()
                .stream()
                .filter(annonce -> !"DELETED".equals(annonce.getStatus()))
                .toList();
    }

    @GetMapping("/{id}")
    public Annonce getAnnonceById(@PathVariable Long id) {
        Annonce annonce = annonceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Annonce introuvable"));

        if ("DELETED".equals(annonce.getStatus())) {
            throw new RuntimeException("Annonce supprimée");
        }

        return annonce;
    }

    @PostMapping
    public Annonce createAnnonce(@RequestBody AnnonceRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Catégorie introuvable"));

        Annonce annonce = new Annonce();
        annonce.setTitle(request.getTitle());
        annonce.setDescription(request.getDescription());
        annonce.setPrice(request.getPrice());
        annonce.setLocation(request.getLocation());
        annonce.setUser(user);
        annonce.setCategory(category);
        annonce.setStatus("ACTIVE");

        return annonceRepository.save(annonce);
    }

    @PutMapping("/{id}")
    public Annonce updateAnnonce(@PathVariable Long id, @RequestBody AnnonceRequest request) {
        Annonce annonce = annonceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Annonce introuvable"));

        if ("DELETED".equals(annonce.getStatus())) {
            throw new RuntimeException("Impossible de modifier une annonce supprimée");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Catégorie introuvable"));

        annonce.setTitle(request.getTitle());
        annonce.setDescription(request.getDescription());
        annonce.setPrice(request.getPrice());
        annonce.setLocation(request.getLocation());
        annonce.setCategory(category);

        return annonceRepository.save(annonce);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAnnonce(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader
    ) {
        try {
            String token = authHeader.replace("Bearer ", "");
            String email = jwtService.extractEmail(token);

            User currentUser = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

            Annonce annonce = annonceRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Annonce introuvable"));

            boolean isOwner = annonce.getUser().getId().equals(currentUser.getId());
            boolean isAdmin = "ADMIN".equals(currentUser.getRole());

            if (!isOwner && !isAdmin) {
                return ResponseEntity.status(403).body("Vous ne pouvez pas supprimer cette annonce.");
            }

            annonce.setStatus("DELETED");
            annonceRepository.save(annonce);

            return ResponseEntity.ok("Annonce supprimée avec succès.");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Erreur suppression annonce : " + e.getMessage());
        }
    }

    @GetMapping("/search")
    public List<Annonce> searchAnnonces(@RequestParam String keyword) {
        return annonceRepository.findByTitleContainingIgnoreCase(keyword)
                .stream()
                .filter(annonce -> !"DELETED".equals(annonce.getStatus()))
                .toList();
    }

    @GetMapping("/category/{categoryId}")
    public List<Annonce> getAnnoncesByCategory(@PathVariable Long categoryId) {
        return annonceRepository.findByCategoryId(categoryId)
                .stream()
                .filter(annonce -> !"DELETED".equals(annonce.getStatus()))
                .toList();
    }

    @GetMapping("/user/{userId}")
    public List<Annonce> getAnnoncesByUser(@PathVariable Long userId) {
        return annonceRepository.findByUserId(userId)
                .stream()
                .filter(annonce -> !"DELETED".equals(annonce.getStatus()))
                .toList();
    }
}