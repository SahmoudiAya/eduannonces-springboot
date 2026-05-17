package com.example.annonces.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.example.annonces.entities.Message;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    List<Message> findBySenderIdOrReceiverIdOrderByCreatedAtAsc(Long senderId, Long receiverId);

    List<Message> findByAnnonceIdOrderByCreatedAtAsc(Long annonceId);

    @Query("""
        SELECT m FROM Message m
        WHERE 
        (
            m.sender.id = :user1Id AND m.receiver.id = :user2Id
        )
        OR
        (
            m.sender.id = :user2Id AND m.receiver.id = :user1Id
        )
        ORDER BY m.createdAt ASC
    """)
    List<Message> findConversationBetweenUsers(Long user1Id, Long user2Id);

    @Query("""
        SELECT m FROM Message m
        WHERE m.annonce.id = :annonceId
        AND
        (
            (
                m.sender.id = :user1Id AND m.receiver.id = :user2Id
            )
            OR
            (
                m.sender.id = :user2Id AND m.receiver.id = :user1Id
            )
        )
        ORDER BY m.createdAt ASC
    """)
    List<Message> findConversationByAnnonceAndUsers(Long annonceId, Long user1Id, Long user2Id);
}