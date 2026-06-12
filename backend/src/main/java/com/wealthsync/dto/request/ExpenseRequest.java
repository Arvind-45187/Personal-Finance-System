package com.wealthsync.dto.request;

import com.wealthsync.entity.Expense;
import com.wealthsync.entity.Income;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;

@Data
public class ExpenseRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 100)
    private String title;

    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be positive")
    private Double amount;

    @NotNull(message = "Category is required")
    private Expense.ExpenseCategory category;

    @Size(max = 50)
    private String customCategory;

    @NotNull(message = "Expense date is required")
    private LocalDate expenseDate;

    @Size(max = 500)
    private String description;

    private Boolean isRecurring = false;

    private Income.RecurringType recurringType;

    @Size(max = 100)
    private String merchant;

    private Expense.PaymentMethod paymentMethod;
}
