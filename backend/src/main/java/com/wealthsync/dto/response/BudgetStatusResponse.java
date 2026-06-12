package com.wealthsync.dto.response;

import com.wealthsync.entity.Expense;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BudgetStatusResponse {
    private Long id;
    private Expense.ExpenseCategory category;
    private String categoryLabel;
    private Integer budgetMonth;
    private Integer budgetYear;
    private Double budgetLimit;
    private Double amountSpent;
    private Double remaining;
    private Double usedPercentage;
    private Double alertThreshold;
    private Boolean isOverBudget;
    private Boolean isNearLimit;
    private Boolean isOverallBudget;
    private String notes;
    private LocalDateTime createdAt;
}
