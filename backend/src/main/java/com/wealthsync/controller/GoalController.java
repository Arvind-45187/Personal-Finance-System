package com.wealthsync.controller;

import com.wealthsync.dto.request.GoalRequest;
import com.wealthsync.dto.response.ApiResponse;
import com.wealthsync.entity.FinancialGoal;
import com.wealthsync.security.UserPrincipal;
import com.wealthsync.service.GoalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/goals")
@RequiredArgsConstructor
@Tag(name = "Financial Goals", description = "Goals tracking and management APIs")
@SecurityRequirement(name = "bearerAuth")
public class GoalController {

    private final GoalService goalService;

    @PostMapping
    @Operation(summary = "Create a new financial goal")
    public ResponseEntity<ApiResponse<FinancialGoal>> createGoal(
            @AuthenticationPrincipal UserPrincipal user,
            @Valid @RequestBody GoalRequest request) {
        FinancialGoal goal = goalService.createGoal(user.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(goal, "Goal created successfully"));
    }

    @GetMapping("/all")
    @Operation(summary = "Get all financial goals")
    public ResponseEntity<ApiResponse<List<FinancialGoal>>> getAllGoals(
            @AuthenticationPrincipal UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.success(goalService.getAllGoals(user.getId())));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a financial goal")
    public ResponseEntity<ApiResponse<FinancialGoal>> updateGoal(
            @AuthenticationPrincipal UserPrincipal user,
            @PathVariable Long id, @Valid @RequestBody GoalRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                goalService.updateGoal(user.getId(), id, request), "Goal updated successfully"));
    }

    @PostMapping("/{id}/contribute")
    @Operation(summary = "Add a contribution to a goal")
    public ResponseEntity<ApiResponse<FinancialGoal>> addContribution(
            @AuthenticationPrincipal UserPrincipal user,
            @PathVariable Long id, @RequestParam Double amount) {
        return ResponseEntity.ok(ApiResponse.success(
                goalService.addContribution(user.getId(), id, amount), "Contribution added successfully"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a financial goal")
    public ResponseEntity<ApiResponse<Void>> deleteGoal(
            @AuthenticationPrincipal UserPrincipal user, @PathVariable Long id) {
        goalService.deleteGoal(user.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(null, "Goal deleted successfully"));
    }
}
