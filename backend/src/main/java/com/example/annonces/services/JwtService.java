package com.example.annonces.services;

import com.example.annonces.entities.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;

@Service
public class JwtService {

    private static final String SECRET = "secret-key-for-annonces-etudiantes-project-change-later";
    private static final long EXPIRATION_SECONDS = 24 * 60 * 60;

    public String generateToken(User user) {
        try {
            String headerJson = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";

            long expiration = (System.currentTimeMillis() / 1000) + EXPIRATION_SECONDS;

            String payloadJson = "{"
                    + "\"sub\":\"" + escape(user.getEmail()) + "\","
                    + "\"role\":\"" + escape(user.getRole()) + "\","
                    + "\"exp\":" + expiration
                    + "}";

            String header = base64Url(headerJson.getBytes(StandardCharsets.UTF_8));
            String body = base64Url(payloadJson.getBytes(StandardCharsets.UTF_8));

            String data = header + "." + body;
            String signature = sign(data);

            return data + "." + signature;

        } catch (Exception e) {
            throw new RuntimeException("Erreur lors de la génération du token JWT", e);
        }
    }

    public String extractEmail(String token) {
        try {
            String payloadJson = getPayloadJson(token);
            return extractString(payloadJson, "sub");
        } catch (Exception e) {
            return null;
        }
    }

    public boolean isTokenValid(String token, UserDetails userDetails) {
        String email = extractEmail(token);

        return email != null
                && email.equals(userDetails.getUsername())
                && !isTokenExpired(token)
                && isSignatureValid(token);
    }

    private boolean isTokenExpired(String token) {
        try {
            String payloadJson = getPayloadJson(token);
            Long exp = extractLong(payloadJson, "exp");

            if (exp == null) {
                return true;
            }

            long now = System.currentTimeMillis() / 1000;
            return exp < now;

        } catch (Exception e) {
            return true;
        }
    }

    private String getPayloadJson(String token) {
        String[] parts = token.split("\\.");

        if (parts.length != 3) {
            throw new RuntimeException("Token invalide");
        }

        byte[] decodedPayload = Base64.getUrlDecoder().decode(parts[1]);
        return new String(decodedPayload, StandardCharsets.UTF_8);
    }

    private boolean isSignatureValid(String token) {
        try {
            String[] parts = token.split("\\.");

            if (parts.length != 3) {
                return false;
            }

            String data = parts[0] + "." + parts[1];
            String expectedSignature = sign(data);

            return MessageDigest.isEqual(
                    expectedSignature.getBytes(StandardCharsets.UTF_8),
                    parts[2].getBytes(StandardCharsets.UTF_8)
            );

        } catch (Exception e) {
            return false;
        }
    }

    private String sign(String data) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");

        SecretKeySpec keySpec = new SecretKeySpec(
                SECRET.getBytes(StandardCharsets.UTF_8),
                "HmacSHA256"
        );

        mac.init(keySpec);

        byte[] signatureBytes = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        return base64Url(signatureBytes);
    }

    private String base64Url(byte[] bytes) {
        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);
    }

    private String extractString(String json, String key) {
        String search = "\"" + key + "\":\"";
        int start = json.indexOf(search);

        if (start == -1) {
            return null;
        }

        start += search.length();

        StringBuilder result = new StringBuilder();
        boolean escaped = false;

        for (int i = start; i < json.length(); i++) {
            char c = json.charAt(i);

            if (escaped) {
                result.append(c);
                escaped = false;
            } else if (c == '\\') {
                escaped = true;
            } else if (c == '"') {
                return result.toString();
            } else {
                result.append(c);
            }
        }

        return null;
    }

    private Long extractLong(String json, String key) {
        String search = "\"" + key + "\":";
        int start = json.indexOf(search);

        if (start == -1) {
            return null;
        }

        start += search.length();

        while (start < json.length() && Character.isWhitespace(json.charAt(start))) {
            start++;
        }

        int end = start;

        while (end < json.length() && Character.isDigit(json.charAt(end))) {
            end++;
        }

        if (end == start) {
            return null;
        }

        return Long.parseLong(json.substring(start, end));
    }

    private String escape(String value) {
        if (value == null) {
            return "";
        }

        return value
                .replace("\\", "\\\\")
                .replace("\"", "\\\"");
    }
}