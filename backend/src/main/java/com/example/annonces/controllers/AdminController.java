package com.example.annonces.controllers;

import com.example.annonces.dto.AdminStatsResponse;
import com.example.annonces.entities.Annonce;
import com.example.annonces.entities.Report;
import com.example.annonces.entities.User;
import com.example.annonces.repositories.AnnonceRepository;
import com.example.annonces.repositories.MessageRepository;
import com.example.annonces.repositories.ReportRepository;
import com.example.annonces.repositories.UserRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final AnnonceRepository annonceRepository;
    private final ReportRepository reportRepository;
    private final MessageRepository messageRepository;

    public AdminController(
            UserRepository userRepository,
            AnnonceRepository annonceRepository,
            ReportRepository reportRepository,
            MessageRepository messageRepository
    ) {
        this.userRepository = userRepository;
        this.annonceRepository = annonceRepository;
        this.reportRepository = reportRepository;
        this.messageRepository = messageRepository;
    }

    @GetMapping("/stats")
    public AdminStatsResponse getStats() {
        long totalUsers = userRepository.count();
        long totalAnnonces = annonceRepository.count();
        long totalReports = reportRepository.count();
        long totalMessages = messageRepository.count();
        long pendingReports = reportRepository.findByStatus("PENDING").size();

        return new AdminStatsResponse(
                totalUsers,
                totalAnnonces,
                totalReports,
                totalMessages,
                pendingReports
        );
    }

    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @GetMapping("/annonces")
    public List<Annonce> getAllAnnonces() {
        return annonceRepository.findAll();
    }

    @GetMapping("/reports")
    public List<Report> getAllReports() {
        return reportRepository.findAll();
    }

    @GetMapping("/reports/pending")
    public List<Report> getPendingReports() {
        return reportRepository.findByStatus("PENDING");
    }

    @PutMapping("/reports/{id}/status")
    public Report updateReportStatus(@PathVariable Long id, @RequestParam String status) {
        Report report = reportRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Signalement introuvable"));

        report.setStatus(status);

        return reportRepository.save(report);
    }

    @DeleteMapping("/annonces/{id}")
    public String deleteAnnonce(@PathVariable Long id) {
        Annonce annonce = annonceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Annonce introuvable"));

        annonceRepository.delete(annonce);

        return "Annonce supprimée par l'administrateur";
    }

    @DeleteMapping("/reports/{id}")
    public String deleteReport(@PathVariable Long id) {
        Report report = reportRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Signalement introuvable"));

        reportRepository.delete(report);

        return "Signalement supprimé par l'administrateur";
    }
}