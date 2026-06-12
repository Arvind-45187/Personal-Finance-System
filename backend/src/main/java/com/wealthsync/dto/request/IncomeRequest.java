package com.wealthsync.dto.request;

import com.wealthsync.entity.Income;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;

@Data
public class IncomeRequest {

    @NotBlank(message = "Source is required")
    @Size(max = 100)
    private String source;

    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be positive")
    private Double amount;

    @NotNull(message = "Category is required")
    private Income.IncomeCategory category;

    @NotNull(message = "Income date is required")
    private LocalDate incomeDate;

    @Size(max = 500)
    private String description;

    private Boolean isRecurring = false;

    private Income.RecurringType recurringType;

    @PositiveOrZero
    private Double taxDeducted = 0.0;
}
