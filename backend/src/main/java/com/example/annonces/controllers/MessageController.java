package com.example.annonces.controllers;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.annonces.dto.MessageRequest;
import com.example.annonces.entities.Annonce;
import com.example.annonces.entities.Message;
import com.example.annonces.entities.User;
import com.example.annonces.repositories.AnnonceRepository;
import com.example.annonces.repositories.MessageRepository;
import com.example.annonces.repositories.UserRepository;
import com.example.annonces.services.MessageWebSocketHandler;

@RestController
@RequestMapping("/api/messages")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class MessageController {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final AnnonceRepository annonceRepository;
    private final MessageWebSocketHandler messageWebSocketHandler;

    public MessageController(
            MessageRepository messageRepository,
            UserRepository userRepository,
            AnnonceRepository annonceRepository,
            MessageWebSocketHandler messageWebSocketHandler
    ) {
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.annonceRepository = annonceRepository;
        this.messageWebSocketHandler = messageWebSocketHandler;
    }

    @PostMapping
    public Message createMessage(@RequestBody MessageRequest request) {

        if (request.getSenderId() == null || request.getReceiverId() == null || request.getAnnonceId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "senderId, receiverId et annonceId sont obligatoires"
            );
        }

        if (request.getContent() == null || request.getContent().trim().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le contenu du message est obligatoire"
            );
        }

        if (request.getSenderId().equals(request.getReceiverId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Impossible d'envoyer un message à soi-même"
            );
        }

        User sender = userRepository.findById(request.getSenderId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Expéditeur introuvable"
                ));

        User receiver = userRepository.findById(request.getReceiverId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Destinataire introuvable"
                ));

        Annonce annonce = annonceRepository.findById(request.getAnnonceId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Annonce introuvable"
                ));

        Message message = new Message();
        message.setSender(sender);
        message.setReceiver(receiver);
        message.setAnnonce(annonce);
        message.setContent(request.getContent().trim());
        message.setCreatedAt(LocalDateTime.now());

        Message savedMessage = messageRepository.save(message);

        broadcastNewMessage(savedMessage);

        return savedMessage;
    }

    @GetMapping
    public List<Message> getAllMessages() {
        return messageRepository.findAll();
    }

    @GetMapping("/{id}")
    public Message getMessageById(@PathVariable Long id) {
        return messageRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Message introuvable"
                ));
    }

    @GetMapping("/user/{userId}")
    public List<Message> getMessagesByUser(@PathVariable Long userId) {
        return messageRepository.findBySenderIdOrReceiverIdOrderByCreatedAtAsc(userId, userId);
    }

    @GetMapping("/annonce/{annonceId}")
    public List<Message> getMessagesByAnnonce(@PathVariable Long annonceId) {
        return messageRepository.findByAnnonceIdOrderByCreatedAtAsc(annonceId);
    }

    @GetMapping("/conversation")
    public List<Message> getConversation(
            @RequestParam Long user1,
            @RequestParam Long user2,
            @RequestParam(required = false) Long annonceId
    ) {
        if (annonceId != null) {
            return messageRepository.findConversationByAnnonceAndUsers(annonceId, user1, user2);
        }

        return messageRepository.findConversationBetweenUsers(user1, user2);
    }

    @PutMapping("/{id}")
    public Message updateMessage(@PathVariable Long id, @RequestBody MessageRequest request) {
        Message message = messageRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Message introuvable"
                ));

        if (request.getContent() == null || request.getContent().trim().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le contenu du message est obligatoire"
            );
        }

        message.setContent(request.getContent().trim());

        Message updatedMessage = messageRepository.save(message);

        broadcastNewMessage(updatedMessage);

        return updatedMessage;
    }

    @DeleteMapping("/{id}")
    public void deleteMessage(@PathVariable Long id) {
        if (!messageRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Message introuvable"
            );
        }

        messageRepository.deleteById(id);
    }

    private void broadcastNewMessage(Message message) {
        String json = "{"
                + "\"type\":\"NEW_MESSAGE\","
                + "\"messageId\":" + message.getId() + ","
                + "\"content\":\"" + escapeJson(message.getContent()) + "\","
                + "\"annonceId\":" + message.getAnnonce().getId() + ","
                + "\"senderId\":" + message.getSender().getId() + ","
                + "\"receiverId\":" + message.getReceiver().getId() + ","
                + "\"createdAt\":\"" + message.getCreatedAt().toString() + "\""
                + "}";

        messageWebSocketHandler.broadcast(json);
    }

    private String escapeJson(String text) {
        if (text == null) {
            return "";
        }

        return text
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }
}