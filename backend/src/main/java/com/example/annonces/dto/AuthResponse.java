package com.example.annonces.dto;

public class AuthResponse {

    private String token;
    private Long userId;
    private String nom;
    private String prenom;
    private String email;
    private String role;

    public AuthResponse(String token, Long userId, String nom, String prenom, String email, String role) {
        this.token = token;
        this.userId = userId;
        this.nom = nom;
        this.prenom = prenom;
        this.email = email;
        this.role = role;
    }

    public String getToken() {
        return token;
    }

    public Long getUserId() {
        return userId;
    }

    public String getNom() {
        return nom;
    }

    public String getPrenom() {
        return prenom;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }
}