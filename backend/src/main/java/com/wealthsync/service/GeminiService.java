package com.wealthsync.service;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    @Value("${gemini.api.key:your-api-key-here}")
    private String apiKey;

    @Value("${gemini.model:gemini-1.5-flash}")
    private String model;

    @Value("${gemini.api.url:https://generativelanguage.googleapis.com/v1beta/models/}")
    private String apiUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    public boolean isConfigured() {
        return apiKey != null && !apiKey.trim().isEmpty() && !apiKey.equals("your-api-key-here")
                && !apiKey.equals("your-gemini-api-key-here");
    }

    public String getGeminiResponse(String prompt) {
        if (!isConfigured()) {
            return "Gemini integration is active! To fully enable AI responses for all your questions, please add your Gemini API Key to the `application.properties` file under `gemini.api.key=YOUR_KEY`.";
        }

        String url = apiUrl + model + ":generateContent?key=" + apiKey;

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = new HashMap<>();
        List<Map<String, Object>> contents = new ArrayList<>();
        Map<String, Object> contentMap = new HashMap<>();
        List<Map<String, String>> parts = new ArrayList<>();
        Map<String, String> textMap = new HashMap<>();

        String fullPrompt = "You are the Personal Finance Management System AI. You can answer any questions the user has. You have a friendly, helpful, and insightful persona. If the user asks about financial data you are provided with, use it effectively.\n\n"
                + prompt;

        textMap.put("text", fullPrompt);
        parts.add(textMap);
        contentMap.put("parts", parts);
        contents.add(contentMap);

        requestBody.put("contents", contents);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<JsonNode> response = restTemplate.postForEntity(url, entity, JsonNode.class);
            JsonNode body = response.getBody();
            if (body != null && body.has("candidates") && body.get("candidates").isArray()
                    && !body.get("candidates").isEmpty()) {
                JsonNode candidate = body.get("candidates").get(0);
                if (candidate.has("content") && candidate.get("content").has("parts")
                        && candidate.get("content").get("parts").isArray()
                        && !candidate.get("content").get("parts").isEmpty()) {
                    JsonNode textPart = candidate.get("content").get("parts").get(0);
                    if (textPart.has("text")) {
                        return textPart.get("text").asText();
                    }
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
            return "Oops! There was an error reaching Gemini: " + e.getMessage();
        }

        return "Sorry, I couldn't generate a response at this time.";
    }
}
