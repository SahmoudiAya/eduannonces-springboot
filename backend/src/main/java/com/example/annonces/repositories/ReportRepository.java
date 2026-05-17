package com.example.annonces.repositories;

import com.example.annonces.entities.Report;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReportRepository extends JpaRepository<Report, Long> {

    List<Report> findByStatus(String status);

    List<Report> findByAnnonceId(Long annonceId);
}