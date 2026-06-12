package com.wealthsync.dto.request;

import com.wealthsync.entity.Expense;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class BudgetRequest {

    @NotNull
    @Min(1)
    @Max(12)
    private Integer budgetMonth;

    @NotNull
    @Min(2020)
    private Integer budgetYear;

    private Expense.ExpenseCategory category;

    @NotNull
    @Positive
    private Double budgetLimit;

    @Min(1)
    @Max(100)
    private Double alertThreshold = 80.0;

    private Boolean isOverallBudget = false;

    @Size(max = 300)
    private String notes;
}
