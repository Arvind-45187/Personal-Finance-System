package com.wealthsync.controller;

import com.wealthsync.dto.response.ApiResponse;
import com.wealthsync.security.UserPrincipal;
import com.wealthsync.service.InsightService;
import com.wealthsync.service.GeminiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final InsightService insightService;
    private final GeminiService geminiService;

    @PostMapping("/message")
    public ResponseEntity<ApiResponse<String>> processChatMessage(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @RequestBody Map<String, String> payload) {

        String userMessage = payload.getOrDefault("message", "");
        String textToProcess = userMessage.toLowerCase();
        LocalDate now = LocalDate.now();
        int month = now.getMonthValue();
        int year = now.getYear();

        String response;

        if (geminiService.isConfigured()) {
            try {
                // Determine if we need to supply contextual financial info for the AI prompt
                if (textToProcess.contains("insight") || textToProcess.contains("spending")
                        || textToProcess.contains("how am i doing")) {
                    List<String> insights = insightService.generateInsights(currentUser.getId(), month, year);
                    String systemContext = "Context - User's current financial insights: " + String.join(", ", insights)
                            + ". ";
                    response = geminiService.getGeminiResponse(systemContext + "User asks: " + userMessage);
                } else if (textToProcess.contains("tip") || textToProcess.contains("advice")
                        || textToProcess.contains("save")) {
                    List<String> tips = insightService.generateTips(currentUser.getId(), month, year);
                    String systemContext = "Context - Budgeting tips: " + String.join(", ", tips) + ". ";
                    response = geminiService.getGeminiResponse(systemContext + "User asks: " + userMessage);
                } else {
                    response = geminiService.getGeminiResponse(userMessage);
                }
            } catch (Exception e) {
                response = "AI Service temporarily unavailable. " + e.getMessage();
            }
        } else {
            // Fallback Responses if Gemini is not configured
            if (textToProcess.contains("config") || textToProcess.contains("gemini") || textToProcess.contains("ai")) {
                response = geminiService.getGeminiResponse(userMessage); // will return the configuration missing
                                                                         // message
            } else if (textToProcess.contains("insight") || textToProcess.contains("spending")
                    || textToProcess.contains("how am i doing")) {
                List<String> insights = insightService.generateInsights(currentUser.getId(), month, year);
                response = "Here are some insights based on your recent activity:\n\n" + String.join("\n", insights);
            } else if (textToProcess.contains("tip") || textToProcess.contains("advice")
                    || textToProcess.contains("save")) {
                List<String> tips = insightService.generateTips(currentUser.getId(), month, year);
                response = "Here are some smart financial tips for you:\n\n" + String.join("\n", tips);
            } else if (textToProcess.contains("hello") || textToProcess.contains("hi")
                    || textToProcess.contains("hey")) {
                response = "Hello there! I'm your AI Budgeting Mentor. To upgrade me to Gemini, configure your Gemini API Key! Otherwise ask me for financial insights, tips, or advice on how to save more!";
            } else if (textToProcess.contains("food") || textToProcess.contains("eat")
                    || textToProcess.contains("dining")) {
                response = "Food is often a major expense. I recommend using the 50/30/20 rule and meal planning to reduce impulse dining. Should I fetch your specific food expenses?";
            } else {
                response = "That's an interesting question! While I'm still learning, I recommend checking your Dashboard for a full breakdown, or ask me for 'insights' or 'tips'!\n\n(Tip: Add your Gemini API Key to unlock advanced AI features!)";
            }
        }

        return ResponseEntity.ok(ApiResponse.success(response, "Success"));
    }
}
