package com.example.annonces.controllers;

import com.example.annonces.entities.Annonce;
import com.example.annonces.entities.AnnonceImage;
import com.example.annonces.repositories.AnnonceImageRepository;
import com.example.annonces.repositories.AnnonceRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/images")
public class ImageController {

    private final AnnonceRepository annonceRepository;
    private final AnnonceImageRepository imageRepository;

    private final String uploadDir = "uploads";

    public ImageController(AnnonceRepository annonceRepository, AnnonceImageRepository imageRepository) {
        this.annonceRepository = annonceRepository;
        this.imageRepository = imageRepository;
    }

    @PostMapping("/annonce/{annonceId}")
    public ResponseEntity<Map<String, Object>> uploadImage(
            @PathVariable Long annonceId,
            @RequestParam("file") MultipartFile file
    ) throws IOException {

        Annonce annonce = annonceRepository.findById(annonceId)
                .orElseThrow(() -> new RuntimeException("Annonce introuvable"));

        if (file.isEmpty()) {
            throw new RuntimeException("Le fichier est vide");
        }

        Path uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();

        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String originalFileName = StringUtils.cleanPath(file.getOriginalFilename());
        String fileName = UUID.randomUUID().toString() + "_" + originalFileName;

        Path destinationPath = uploadPath.resolve(fileName).normalize();

        Files.copy(file.getInputStream(), destinationPath, StandardCopyOption.REPLACE_EXISTING);

        AnnonceImage image = new AnnonceImage();
        image.setFileName(fileName);
        image.setFilePath("/uploads/" + fileName);
        image.setAnnonce(annonce);

        AnnonceImage savedImage = imageRepository.save(image);

        Map<String, Object> response = new HashMap<>();
        response.put("id", savedImage.getId());
        response.put("fileName", savedImage.getFileName());
        response.put("filePath", savedImage.getFilePath());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/annonce/{annonceId}")
    public List<AnnonceImage> getImagesByAnnonce(@PathVariable Long annonceId) {
        return imageRepository.findByAnnonceId(annonceId);
    }
}