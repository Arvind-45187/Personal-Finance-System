package com.wealthsync.controller;

import com.wealthsync.repository.ExpenseRepository;
import com.wealthsync.repository.FinancialGoalRepository;
import com.wealthsync.repository.IncomeRepository;
import com.wealthsync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final IncomeRepository incomeRepository;
    private final ExpenseRepository expenseRepository;
    private final FinancialGoalRepository financialGoalRepository;
    private final com.wealthsync.repository.AuditLogRepository auditLogRepository;

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getSystemStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalIncomes", incomeRepository.count());
        stats.put("totalExpenses", expenseRepository.count());
        stats.put("totalGoals", financialGoalRepository.count());
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getAllUsers() {
        List<Map<String, Object>> users = userRepository.findAll().stream()
                .map(user -> {
                    Map<String, Object> userMap = new HashMap<>();
                    userMap.put("id", user.getId());
                    userMap.put("username", user.getUsername());
                    userMap.put("email", user.getEmail());
                    userMap.put("firstName", user.getFirstName());
                    userMap.put("lastName", user.getLastName());
                    userMap.put("roles", user.getRoles().stream()
                            .map(role -> role.getName().name())
                            .collect(Collectors.toList()));
                    userMap.put("createdAt", user.getCreatedAt());
                    userMap.put("isEnabled", user.getIsEnabled());
                    return userMap;
                }).collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/users/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<com.wealthsync.dto.response.ApiResponse<Void>> removeUser(
            @org.springframework.web.bind.annotation.PathVariable Long userId) {
        userRepository.deleteById(userId);
        return ResponseEntity.ok(com.wealthsync.dto.response.ApiResponse.success(null, "User removed successfully"));
    }

    @GetMapping("/users/{userId}/activity")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<com.wealthsync.entity.AuditLog>> getUserActivity(
            @org.springframework.web.bind.annotation.PathVariable Long userId) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(0, 100,
                org.springframework.data.domain.Sort.by("createdAt").descending());
        List<com.wealthsync.entity.AuditLog> activities = auditLogRepository
                .findByUserIdOrderByCreatedAtDesc(userId, pageable).getContent();
        return ResponseEntity.ok(activities);
    }
}
