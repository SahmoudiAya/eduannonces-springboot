package com.example.annonces.dto;

public class AdminStatsResponse {

    private long totalUsers;
    private long totalAnnonces;
    private long totalReports;
    private long totalMessages;
    private long pendingReports;

    public AdminStatsResponse(long totalUsers, long totalAnnonces, long totalReports, long totalMessages, long pendingReports) {
        this.totalUsers = totalUsers;
        this.totalAnnonces = totalAnnonces;
        this.totalReports = totalReports;
        this.totalMessages = totalMessages;
        this.pendingReports = pendingReports;
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public long getTotalAnnonces() {
        return totalAnnonces;
    }

    public long getTotalReports() {
        return totalReports;
    }

    public long getTotalMessages() {
        return totalMessages;
    }

    public long getPendingReports() {
        return pendingReports;
    }
}