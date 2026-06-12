package com.wealthsync.controller;

import com.wealthsync.dto.request.ExpenseRequest;
import com.wealthsync.dto.response.ApiResponse;
import com.wealthsync.entity.Expense;
import com.wealthsync.security.UserPrincipal;
import com.wealthsync.service.ExpenseService;
import com.wealthsync.service.FileStorageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/expense")
@RequiredArgsConstructor
@Tag(name = "Expense Management", description = "Expense tracking APIs")
@SecurityRequirement(name = "bearerAuth")
public class ExpenseController {

    private final ExpenseService expenseService;
    private final FileStorageService fileStorageService;

    @PostMapping
    @Operation(summary = "Add a new expense")
    public ResponseEntity<ApiResponse<Expense>> addExpense(
            @AuthenticationPrincipal UserPrincipal user,
            @Valid @RequestBody ExpenseRequest request) {
        Expense expense = expenseService.addExpense(user.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(expense, "Expense added successfully"));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an expense")
    public ResponseEntity<ApiResponse<Expense>> updateExpense(
            @AuthenticationPrincipal UserPrincipal user,
            @PathVariable Long id, @Valid @RequestBody ExpenseRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                expenseService.updateExpense(user.getId(), id, request), "Expense updated successfully"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an expense")
    public ResponseEntity<ApiResponse<Void>> deleteExpense(
            @AuthenticationPrincipal UserPrincipal user, @PathVariable Long id) {
        expenseService.deleteExpense(user.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(null, "Expense deleted successfully"));
    }

    @PostMapping("/{id}/receipt")
    @Operation(summary = "Upload receipt for an expense")
    public ResponseEntity<ApiResponse<Expense>> uploadReceipt(
            @AuthenticationPrincipal UserPrincipal user,
            @PathVariable Long id, @RequestParam("file") MultipartFile file) {
        String filePath = fileStorageService.storeReceipt(file);
        Expense expense = expenseService.updateReceiptPath(user.getId(), id, filePath);
        return ResponseEntity.ok(ApiResponse.success(expense, "Receipt uploaded successfully"));
    }

    @GetMapping
    @Operation(summary = "Get all expenses with pagination")
    public ResponseEntity<ApiResponse<Page<Expense>>> getAllExpenses(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(expenseService.getAllExpenses(user.getId(),
                PageRequest.of(page, size, Sort.by("expenseDate").descending()))));
    }

    @GetMapping("/monthly")
    @Operation(summary = "Get monthly expenses")
    public ResponseEntity<ApiResponse<List<Expense>>> getMonthlyExpenses(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam(defaultValue = "0") int month,
            @RequestParam(defaultValue = "0") int year) {
        int m = month == 0 ? LocalDate.now().getMonthValue() : month;
        int y = year == 0 ? LocalDate.now().getYear() : year;
        return ResponseEntity.ok(ApiResponse.success(expenseService.getMonthlyExpenses(user.getId(), m, y)));
    }

    @GetMapping("/monthly/total")
    @Operation(summary = "Get monthly expense total")
    public ResponseEntity<ApiResponse<Double>> getMonthlyTotal(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam(defaultValue = "0") int month, @RequestParam(defaultValue = "0") int year) {
        int m = month == 0 ? LocalDate.now().getMonthValue() : month;
        int y = year == 0 ? LocalDate.now().getYear() : year;
        return ResponseEntity.ok(ApiResponse.success(expenseService.getMonthlyTotal(user.getId(), m, y)));
    }

    @GetMapping("/category-breakdown")
    @Operation(summary = "Get expense breakdown by category")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getCategoryBreakdown(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam(defaultValue = "0") int month, @RequestParam(defaultValue = "0") int year) {
        int m = month == 0 ? LocalDate.now().getMonthValue() : month;
        int y = year == 0 ? LocalDate.now().getYear() : year;
        return ResponseEntity.ok(ApiResponse.success(expenseService.getCategoryBreakdown(user.getId(), m, y)));
    }

    @GetMapping("/trend")
    @Operation(summary = "Get monthly expense trend")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getTrend(
            @AuthenticationPrincipal UserPrincipal user, @RequestParam(defaultValue = "0") int year) {
        int y = year == 0 ? LocalDate.now().getYear() : year;
        return ResponseEntity.ok(ApiResponse.success(expenseService.getMonthlyTrend(user.getId(), y)));
    }

    @GetMapping("/date-range")
    public ResponseEntity<ApiResponse<List<Expense>>> getByDateRange(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(ApiResponse.success(expenseService.getByDateRange(user.getId(), startDate, endDate)));
    }
}
