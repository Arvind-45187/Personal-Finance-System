package com.wealthsync.service;

import com.wealthsync.repository.ExpenseRepository;
import com.wealthsync.repository.IncomeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * AI-inspired rule-based insight engine.
 * Analyzes spending patterns and generates personalized financial insights.
 */
@Service
@RequiredArgsConstructor
public class InsightService {

    private final ExpenseRepository expenseRepository;
    private final IncomeRepository incomeRepository;

    public List<String> generateInsights(Long userId, int month, int year) {
        List<String> insights = new ArrayList<>();

        // Get this month and last month totals
        int lastMonth = month == 1 ? 12 : month - 1;
        int lastMonthYear = month == 1 ? year - 1 : year;

        Double thisMonthExpense = expenseRepository.sumByUserIdAndMonthAndYear(userId, month, year);
        Double lastMonthExpense = expenseRepository.sumByUserIdAndMonthAndYear(userId, lastMonth, lastMonthYear);
        Double incomeRaw = incomeRepository.sumByUserIdAndMonthAndYear(userId, month, year);

        final double expenseThis = thisMonthExpense != null ? thisMonthExpense : 0.0;
        final double expenseLast = lastMonthExpense != null ? lastMonthExpense : 0.0;
        final double incomeThis = incomeRaw != null ? incomeRaw : 0.0;

        // Spending trend insight
        if (expenseLast > 0) {
            double changePercent = ((expenseThis - expenseLast) / expenseLast) * 100;
            if (changePercent > 20) {
                insights.add(
                        String.format("📈 Your spending increased by %.0f%% compared to last month", changePercent));
            } else if (changePercent < -15) {
                insights.add(
                        String.format("✅ Great job! You spent %.0f%% less than last month", Math.abs(changePercent)));
            }
        }

        // Savings rate insight
        if (incomeThis > 0) {
            double savingsRate = ((incomeThis - expenseThis) / incomeThis) * 100;
            if (savingsRate >= 30) {
                insights.add(
                        String.format("🏆 Excellent! You're saving %.0f%% of your income this month", savingsRate));
            } else if (savingsRate >= 15) {
                insights.add(String.format("👍 You're saving %.0f%% of your income — keep it up!", savingsRate));
            } else if (savingsRate < 10) {
                insights.add("⚠️ Your savings rate is below 10% — consider cutting discretionary expenses");
            }
        }

        // Category specific insights
        List<Object[]> categories = expenseRepository.sumByCategoryForMonth(userId, month, year);
        if (!categories.isEmpty()) {
            // Find top spending category
            Object[] topCategory = categories.stream()
                    .max((a, b) -> Double.compare(((Number) a[1]).doubleValue(), ((Number) b[1]).doubleValue()))
                    .orElse(null);
            if (topCategory != null) {
                insights.add(String.format("🔝 Your highest spending this month is on %s (₹%.2f)",
                        topCategory[0], ((Number) topCategory[1]).doubleValue()));
            }

            // Food spending detection
            if (incomeThis > 0) {
                categories.stream()
                        .filter(r -> "FOOD".equals(r[0].toString()))
                        .findFirst()
                        .ifPresent(r -> {
                            double foodSpend = ((Number) r[1]).doubleValue();
                            if ((foodSpend / incomeThis) > 0.25) {
                                insights.add(String.format(
                                        "🍕 Food expenses are %.0f%% of your income — try meal planning to save more",
                                        (foodSpend / incomeThis) * 100));
                            }
                        });
            }
        }

        // Category comparison with last month
        List<Object[]> lastMonthCategories = expenseRepository.sumByCategoryForMonth(userId, lastMonth, lastMonthYear);
        Map<String, Double> lastMonthMap = lastMonthCategories.stream().collect(
                Collectors.toMap(r -> r[0].toString(), r -> ((Number) r[1]).doubleValue()));

        for (Object[] row : categories) {
            String cat = row[0].toString();
            double thisAmt = ((Number) row[1]).doubleValue();
            Double lastAmt = lastMonthMap.get(cat);
            if (lastAmt != null && lastAmt > 0) {
                double change = ((thisAmt - lastAmt) / lastAmt) * 100;
                if (change > 30) {
                    insights.add(String.format("📊 You spent %.0f%% more on %s compared to last month", change, cat));
                }
            }
        }

        if (insights.isEmpty()) {
            insights.add("📊 Keep tracking your expenses to get personalized insights!");
        }

        return insights;
    }

    public List<String> generateTips(Long userId, int month, int year) {
        List<String> tips = new ArrayList<>();
        tips.add("💡 Set up automatic transfers to savings on payday");
        tips.add("📱 Use the 50/30/20 rule: 50% needs, 30% wants, 20% savings");
        tips.add("🎯 Review your financial goals monthly to stay on track");
        tips.add("📈 Consider investing your surplus savings in SIP or mutual funds");
        tips.add("🛒 Plan your grocery shopping list to reduce impulse purchases");
        tips.add("☕ Small daily expenses add up — track your coffee and dining spending");
        return tips;
    }
}
