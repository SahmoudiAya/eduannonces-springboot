package com.example.annonces.dto;

public class MessageRequest {

    private Long senderId;
    private Long receiverId;
    private Long annonceId;
    private String content;

    public MessageRequest() {
    }

    public MessageRequest(Long senderId, Long receiverId, Long annonceId, String content) {
        this.senderId = senderId;
        this.receiverId = receiverId;
        this.annonceId = annonceId;
        this.content = content;
    }

    public Long getSenderId() {
        return senderId;
    }

    public void setSenderId(Long senderId) {
        this.senderId = senderId;
    }

    public Long getReceiverId() {
        return receiverId;
    }

    public void setReceiverId(Long receiverId) {
        this.receiverId = receiverId;
    }

    public Long getAnnonceId() {
        return annonceId;
    }

    public void setAnnonceId(Long annonceId) {
        this.annonceId = annonceId;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }
}