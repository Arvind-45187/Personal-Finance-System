package com.wealthsync.dto.request;

import com.wealthsync.entity.FinancialGoal;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;

@Data
public class GoalRequest {

    @NotBlank
    @Size(max = 100)
    private String title;

    @Size(max = 500)
    private String description;

    private FinancialGoal.GoalType goalType;

    @NotNull
    @Positive
    private Double targetAmount;

    @PositiveOrZero
    private Double currentAmount = 0.0;

    private LocalDate targetDate;

    private String priority = "MEDIUM";

    @Size(max = 10)
    private String iconEmoji;

    @Size(max = 10)
    private String colorCode;
}
