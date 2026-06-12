package com.wealthsync.controller;

import com.wealthsync.dto.request.BudgetRequest;
import com.wealthsync.dto.response.ApiResponse;
import com.wealthsync.dto.response.BudgetStatusResponse;
import com.wealthsync.entity.Budget;
import com.wealthsync.security.UserPrincipal;
import com.wealthsync.service.BudgetService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/budget")
@RequiredArgsConstructor
@Tag(name = "Budget Management", description = "Budget planning and tracking APIs")
@SecurityRequirement(name = "bearerAuth")
public class BudgetController {

    private final BudgetService budgetService;

    @PostMapping("/set")
    @Operation(summary = "Set or update a budget")
    public ResponseEntity<ApiResponse<Budget>> setBudget(
            @AuthenticationPrincipal UserPrincipal user,
            @Valid @RequestBody BudgetRequest request) {
        Budget budget = budgetService.setBudget(user.getId(), request);
        return ResponseEntity.ok(ApiResponse.success(budget, "Budget set successfully"));
    }

    @GetMapping("/status")
    @Operation(summary = "Get budget status with spending data")
    public ResponseEntity<ApiResponse<List<BudgetStatusResponse>>> getBudgetStatus(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam(defaultValue = "0") int month,
            @RequestParam(defaultValue = "0") int year) {
        int m = month == 0 ? LocalDate.now().getMonthValue() : month;
        int y = year == 0 ? LocalDate.now().getYear() : year;
        return ResponseEntity.ok(ApiResponse.success(budgetService.getBudgetStatus(user.getId(), m, y)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a budget")
    public ResponseEntity<ApiResponse<Void>> deleteBudget(
            @AuthenticationPrincipal UserPrincipal user, @PathVariable Long id) {
        budgetService.deleteBudget(user.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(null, "Budget deleted successfully"));
    }
}
