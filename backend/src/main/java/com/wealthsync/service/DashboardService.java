package com.wealthsync.service;

import com.wealthsync.dto.response.DashboardResponse;
import com.wealthsync.entity.FinancialGoal;
import com.wealthsync.repository.ExpenseRepository;
import com.wealthsync.repository.FinancialGoalRepository;
import com.wealthsync.repository.IncomeRepository;
import com.wealthsync.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final IncomeRepository incomeRepository;
    private final ExpenseRepository expenseRepository;
    private final FinancialGoalRepository goalRepository;
    private final NotificationRepository notificationRepository;
    private final InsightService insightService;

    public DashboardResponse getDashboard(Long userId) {
        LocalDate now = LocalDate.now();
        int currentMonth = now.getMonthValue();
        int currentYear = now.getYear();

        // Monthly totals
        Double monthlyIncome = incomeRepository.sumByUserIdAndMonthAndYear(userId, currentMonth, currentYear);
        Double monthlyExpense = expenseRepository.sumByUserIdAndMonthAndYear(userId, currentMonth, currentYear);
        monthlyIncome = monthlyIncome != null ? monthlyIncome : 0.0;
        monthlyExpense = monthlyExpense != null ? monthlyExpense : 0.0;
        double monthlySavings = monthlyIncome - monthlyExpense;
        double savingsPercent = monthlyIncome > 0 ? (monthlySavings / monthlyIncome) * 100 : 0;

        // YTD totals
        Double ytdIncome = incomeRepository.sumByUserIdAndYear(userId, currentYear);
        Double ytdExpense = expenseRepository.sumByUserIdAndYear(userId, currentYear);
        ytdIncome = ytdIncome != null ? ytdIncome : 0.0;
        ytdExpense = ytdExpense != null ? ytdExpense : 0.0;

        // Goal stats
        List<FinancialGoal> allGoals = goalRepository.findByUserIdOrderByCreatedAtDesc(userId);
        long achievedGoals = allGoals.stream().filter(g -> g.getStatus() == FinancialGoal.GoalStatus.ACHIEVED).count();
        long inProgressGoals = allGoals.stream().filter(g -> g.getStatus() == FinancialGoal.GoalStatus.IN_PROGRESS)
                .count();

        // Category breakdowns
        Map<String, Double> expenseByCategory = getExpenseCategoryMap(userId, currentMonth, currentYear);
        Map<String, Double> incomeByCategory = getIncomeCategoryMap(userId, currentMonth, currentYear);

        // Monthly trend (last 6 months)
        List<DashboardResponse.MonthlyData> trend = buildMonthlyTrend(userId, currentYear);

        // Insights
        List<String> insights = insightService.generateInsights(userId, currentMonth, currentYear);
        List<String> tips = insightService.generateTips(userId, currentMonth, currentYear);

        // Unread notifications
        Long unreadCount = notificationRepository.countByUserIdAndIsReadFalse(userId);

        return DashboardResponse.builder()
                .totalIncomeThisMonth(monthlyIncome)
                .totalExpenseThisMonth(monthlyExpense)
                .netSavingsThisMonth(monthlySavings)
                .savingsPercentage(Math.max(0, savingsPercent))
                .totalIncomeYTD(ytdIncome)
                .totalExpenseYTD(ytdExpense)
                .netSavingsYTD(ytdIncome - ytdExpense)
                .expenseByCategory(expenseByCategory)
                .incomeByCategory(incomeByCategory)
                .monthlyTrend(trend)
                .totalGoals((long) allGoals.size())
                .achievedGoals(achievedGoals)
                .inProgressGoals(inProgressGoals)
                .insights(insights)
                .tips(tips)
                .unreadNotifications(unreadCount)
                .build();
    }

    private Map<String, Double> getExpenseCategoryMap(Long userId, int month, int year) {
        List<Object[]> results = expenseRepository.sumByCategoryForMonth(userId, month, year);
        return results.stream().collect(Collectors.toMap(
                r -> r[0].toString(), r -> ((Number) r[1]).doubleValue()));
    }

    private Map<String, Double> getIncomeCategoryMap(Long userId, int month, int year) {
        List<Object[]> results = incomeRepository.sumByCategoryForMonth(userId, month, year);
        return results.stream().collect(Collectors.toMap(
                r -> r[0].toString(), r -> ((Number) r[1]).doubleValue()));
    }

    private List<DashboardResponse.MonthlyData> buildMonthlyTrend(Long userId, int year) {
        List<DashboardResponse.MonthlyData> trend = new ArrayList<>();
        int currentMonth = LocalDate.now().getMonthValue();
        for (int m = Math.max(1, currentMonth - 5); m <= currentMonth; m++) {
            Double inc = incomeRepository.sumByUserIdAndMonthAndYear(userId, m, year);
            Double exp = expenseRepository.sumByUserIdAndMonthAndYear(userId, m, year);
            inc = inc != null ? inc : 0.0;
            exp = exp != null ? exp : 0.0;
            String monthName = Month.of(m).getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            trend.add(DashboardResponse.MonthlyData.builder()
                    .month(monthName)
                    .income(inc)
                    .expense(exp)
                    .savings(inc - exp)
                    .build());
        }
        return trend;
    }
}
