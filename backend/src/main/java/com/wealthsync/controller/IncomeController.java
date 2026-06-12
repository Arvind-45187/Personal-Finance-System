package com.wealthsync.controller;

import com.wealthsync.dto.request.IncomeRequest;
import com.wealthsync.dto.response.ApiResponse;
import com.wealthsync.entity.Income;
import com.wealthsync.security.UserPrincipal;
import com.wealthsync.service.IncomeService;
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

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/income")
@RequiredArgsConstructor
@Tag(name = "Income Management", description = "Income tracking APIs")
@SecurityRequirement(name = "bearerAuth")
public class IncomeController {

    private final IncomeService incomeService;

    @PostMapping
    @Operation(summary = "Add a new income record")
    public ResponseEntity<ApiResponse<Income>> addIncome(
            @AuthenticationPrincipal UserPrincipal user,
            @Valid @RequestBody IncomeRequest request) {
        Income income = incomeService.addIncome(user.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(income, "Income added successfully"));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an income record")
    public ResponseEntity<ApiResponse<Income>> updateIncome(
            @AuthenticationPrincipal UserPrincipal user,
            @PathVariable Long id, @Valid @RequestBody IncomeRequest request) {
        Income income = incomeService.updateIncome(user.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success(income, "Income updated successfully"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an income record")
    public ResponseEntity<ApiResponse<Void>> deleteIncome(
            @AuthenticationPrincipal UserPrincipal user, @PathVariable Long id) {
        incomeService.deleteIncome(user.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(null, "Income deleted successfully"));
    }

    @GetMapping
    @Operation(summary = "Get all incomes with pagination")
    public ResponseEntity<ApiResponse<Page<Income>>> getAllIncomes(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<Income> incomes = incomeService.getAllIncomes(user.getId(),
                PageRequest.of(page, size, Sort.by("incomeDate").descending()));
        return ResponseEntity.ok(ApiResponse.success(incomes));
    }

    @GetMapping("/monthly")
    @Operation(summary = "Get monthly incomes")
    public ResponseEntity<ApiResponse<List<Income>>> getMonthlyIncomes(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam(defaultValue = "0") int month,
            @RequestParam(defaultValue = "0") int year) {
        int m = month == 0 ? LocalDate.now().getMonthValue() : month;
        int y = year == 0 ? LocalDate.now().getYear() : year;
        return ResponseEntity.ok(ApiResponse.success(incomeService.getMonthlyIncomes(user.getId(), m, y)));
    }

    @GetMapping("/monthly/total")
    @Operation(summary = "Get monthly income total")
    public ResponseEntity<ApiResponse<Double>> getMonthlyTotal(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam(defaultValue = "0") int month,
            @RequestParam(defaultValue = "0") int year) {
        int m = month == 0 ? LocalDate.now().getMonthValue() : month;
        int y = year == 0 ? LocalDate.now().getYear() : year;
        return ResponseEntity.ok(ApiResponse.success(incomeService.getMonthlyTotal(user.getId(), m, y)));
    }

    @GetMapping("/category-breakdown")
    @Operation(summary = "Get income breakdown by category")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getCategoryBreakdown(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam(defaultValue = "0") int month,
            @RequestParam(defaultValue = "0") int year) {
        int m = month == 0 ? LocalDate.now().getMonthValue() : month;
        int y = year == 0 ? LocalDate.now().getYear() : year;
        return ResponseEntity.ok(ApiResponse.success(incomeService.getCategoryBreakdown(user.getId(), m, y)));
    }

    @GetMapping("/trend")
    @Operation(summary = "Get monthly income trend for a year")
    public ResponseEntity<ApiResponse<Map<String, Double>>> getTrend(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam(defaultValue = "0") int year) {
        int y = year == 0 ? LocalDate.now().getYear() : year;
        return ResponseEntity.ok(ApiResponse.success(incomeService.getMonthlyTrend(user.getId(), y)));
    }

    @GetMapping("/date-range")
    @Operation(summary = "Get incomes within a date range")
    public ResponseEntity<ApiResponse<List<Income>>> getByDateRange(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(ApiResponse.success(incomeService.getByDateRange(user.getId(), startDate, endDate)));
    }
}
