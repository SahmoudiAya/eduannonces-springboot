package com.example.annonces.controllers;

import com.example.annonces.dto.ReportRequest;
import com.example.annonces.entities.Annonce;
import com.example.annonces.entities.Report;
import com.example.annonces.entities.User;
import com.example.annonces.repositories.AnnonceRepository;
import com.example.annonces.repositories.ReportRepository;
import com.example.annonces.repositories.UserRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportRepository reportRepository;
    private final AnnonceRepository annonceRepository;
    private final UserRepository userRepository;

    public ReportController(
            ReportRepository reportRepository,
            AnnonceRepository annonceRepository,
            UserRepository userRepository
    ) {
        this.reportRepository = reportRepository;
        this.annonceRepository = annonceRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<Report> getAllReports() {
        return reportRepository.findAll();
    }

    @GetMapping("/pending")
    public List<Report> getPendingReports() {
        return reportRepository.findByStatus("PENDING");
    }

    @GetMapping("/annonce/{annonceId}")
    public List<Report> getReportsByAnnonce(@PathVariable Long annonceId) {
        return reportRepository.findByAnnonceId(annonceId);
    }

    @PostMapping
    public Report createReport(@RequestBody ReportRequest request) {
        Annonce annonce = annonceRepository.findById(request.getAnnonceId())
                .orElseThrow(() -> new RuntimeException("Annonce introuvable"));

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        Report report = new Report();
        report.setAnnonce(annonce);
        report.setReportedBy(user);
        report.setReason(request.getReason());
        report.setDescription(request.getDescription());
        report.setStatus("PENDING");

        return reportRepository.save(report);
    }

    @PutMapping("/{id}/status")
    public Report updateReportStatus(@PathVariable Long id, @RequestParam String status) {
        Report report = reportRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Signalement introuvable"));

        report.setStatus(status);

        return reportRepository.save(report);
    }

    @DeleteMapping("/{id}")
    public String deleteReport(@PathVariable Long id) {
        Report report = reportRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Signalement introuvable"));

        reportRepository.delete(report);

        return "Signalement supprimé avec succès";
    }
}