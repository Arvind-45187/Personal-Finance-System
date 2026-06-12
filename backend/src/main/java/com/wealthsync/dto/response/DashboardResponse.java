package com.wealthsync.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {
    // Summary
    private Double totalIncomeThisMonth;
    private Double totalExpenseThisMonth;
    private Double netSavingsThisMonth;
    private Double savingsPercentage;

    // YTD
    private Double totalIncomeYTD;
    private Double totalExpenseYTD;
    private Double netSavingsYTD;

    // Budget
    private Double totalBudget;
    private Double budgetUsedPercentage;
    private String budgetStatus;

    // Goals
    private Long totalGoals;
    private Long achievedGoals;
    private Long inProgressGoals;

    // Charts data
    private Map<String, Double> expenseByCategory;
    private Map<String, Double> incomeByCategory;
    private List<MonthlyData> monthlyTrend;

    // Insights
    private List<String> insights;
    private List<String> tips;

    // Unread notifications
    private Long unreadNotifications;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MonthlyData {
        private String month;
        private Double income;
        private Double expense;
        private Double savings;
    }
}
