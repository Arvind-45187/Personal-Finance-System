package com.wealthsync.service;

import com.wealthsync.dto.request.BudgetRequest;
import com.wealthsync.dto.response.BudgetStatusResponse;
import com.wealthsync.entity.Budget;
import com.wealthsync.entity.Expense;
import com.wealthsync.entity.Notification;
import com.wealthsync.entity.User;
import com.wealthsync.exception.ResourceNotFoundException;
import com.wealthsync.repository.BudgetRepository;
import com.wealthsync.repository.ExpenseRepository;
import com.wealthsync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Transactional
    public Budget setBudget(Long userId, BudgetRequest request) {
        User user = getUser(userId);

        // Check if budget already exists for this category/overall
        Budget existing = null;
        if (Boolean.TRUE.equals(request.getIsOverallBudget())) {
            existing = budgetRepository.findByUserIdAndIsOverallBudgetTrueAndBudgetMonthAndBudgetYear(
                    userId, request.getBudgetMonth(), request.getBudgetYear()).orElse(null);
        } else if (request.getCategory() != null) {
            existing = budgetRepository.findByUserIdAndCategoryAndBudgetMonthAndBudgetYear(
                    userId, request.getCategory(), request.getBudgetMonth(), request.getBudgetYear()).orElse(null);
        }

        Budget budget;
        if (existing != null) {
            existing.setBudgetLimit(request.getBudgetLimit());
            existing.setAlertThreshold(request.getAlertThreshold());
            existing.setNotes(request.getNotes());
            budget = budgetRepository.save(existing);
        } else {
            budget = Budget.builder()
                    .user(user)
                    .budgetMonth(request.getBudgetMonth())
                    .budgetYear(request.getBudgetYear())
                    .category(request.getCategory())
                    .budgetLimit(request.getBudgetLimit())
                    .alertThreshold(request.getAlertThreshold())
                    .isOverallBudget(request.getIsOverallBudget())
                    .notes(request.getNotes())
                    .build();
            budget = budgetRepository.save(budget);
        }
        return budget;
    }

    public List<BudgetStatusResponse> getBudgetStatus(Long userId, int month, int year) {
        List<Budget> budgets = budgetRepository.findByUserIdAndBudgetMonthAndBudgetYear(userId, month, year);
        return budgets.stream().map(b -> buildStatusResponse(b, userId, month, year)).collect(Collectors.toList());
    }

    public void checkAndNotifyBudget(Long userId, Expense.ExpenseCategory category, int month, int year) {
        // Check category budget
        budgetRepository.findByUserIdAndCategoryAndBudgetMonthAndBudgetYear(userId, category, month, year)
                .ifPresent(budget -> {
                    Double spent = expenseRepository.sumByCategoryAndMonthAndYear(userId, category, month, year);
                    if (spent == null)
                        return;
                    double percent = (spent / budget.getBudgetLimit()) * 100;

                    if (percent >= 100) {
                        notificationService.createNotification(userId,
                                "🚨 Budget Exceeded!",
                                String.format("You've exceeded your %s budget by ₹%.2f",
                                        category.name(), spent - budget.getBudgetLimit()),
                                Notification.NotificationType.BUDGET_EXCEEDED, Notification.Priority.URGENT);
                    } else if (percent >= budget.getAlertThreshold()) {
                        notificationService.createNotification(userId,
                                "⚠️ Budget Alert",
                                String.format("You've used %.0f%% of your %s budget", percent, category.name()),
                                Notification.NotificationType.BUDGET_ALERT, Notification.Priority.HIGH);
                    }
                });

        // Check overall budget
        budgetRepository.findByUserIdAndIsOverallBudgetTrueAndBudgetMonthAndBudgetYear(userId, month, year)
                .ifPresent(budget -> {
                    Double totalSpent = expenseRepository.sumByUserIdAndMonthAndYear(userId, month, year);
                    if (totalSpent == null)
                        return;
                    double percent = (totalSpent / budget.getBudgetLimit()) * 100;
                    if (percent >= budget.getAlertThreshold() && percent < 100) {
                        notificationService.createNotification(userId,
                                "⚠️ Overall Budget Alert",
                                String.format("You've used %.0f%% of your monthly budget (₹%.2f spent of ₹%.2f)",
                                        percent, totalSpent, budget.getBudgetLimit()),
                                Notification.NotificationType.BUDGET_ALERT, Notification.Priority.HIGH);
                    }
                });
    }

    private BudgetStatusResponse buildStatusResponse(Budget budget, Long userId, int month, int year) {
        Double spent;
        if (Boolean.TRUE.equals(budget.getIsOverallBudget())) {
            Double total = expenseRepository.sumByUserIdAndMonthAndYear(userId, month, year);
            spent = total != null ? total : 0.0;
        } else {
            Double categorySpent = expenseRepository.sumByCategoryAndMonthAndYear(
                    userId, budget.getCategory(), month, year);
            spent = categorySpent != null ? categorySpent : 0.0;
        }

        double remaining = budget.getBudgetLimit() - spent;
        double usedPercent = (spent / budget.getBudgetLimit()) * 100;

        return BudgetStatusResponse.builder()
                .id(budget.getId())
                .category(budget.getCategory())
                .categoryLabel(budget.getCategory() != null ? budget.getCategory().name() : "OVERALL")
                .budgetMonth(budget.getBudgetMonth())
                .budgetYear(budget.getBudgetYear())
                .budgetLimit(budget.getBudgetLimit())
                .amountSpent(spent)
                .remaining(remaining)
                .usedPercentage(Math.min(100, usedPercent))
                .alertThreshold(budget.getAlertThreshold())
                .isOverBudget(spent > budget.getBudgetLimit())
                .isNearLimit(usedPercent >= budget.getAlertThreshold() && usedPercent < 100)
                .isOverallBudget(budget.getIsOverallBudget())
                .notes(budget.getNotes())
                .createdAt(budget.getCreatedAt())
                .build();
    }

    @Transactional
    public void deleteBudget(Long userId, Long budgetId) {
        Budget budget = budgetRepository.findById(budgetId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", "id", budgetId));
        if (!budget.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Budget", "id", budgetId);
        }
        budgetRepository.delete(budget);
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }
}
