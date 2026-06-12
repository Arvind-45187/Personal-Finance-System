package com.wealthsync.service;

import com.wealthsync.dto.request.ExpenseRequest;
import com.wealthsync.entity.Expense;
import com.wealthsync.entity.User;
import com.wealthsync.exception.BadRequestException;
import com.wealthsync.exception.ResourceNotFoundException;
import com.wealthsync.repository.ExpenseRepository;
import com.wealthsync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final BudgetService budgetService;

    @Transactional
    public Expense addExpense(Long userId, ExpenseRequest request) {
        User user = getUser(userId);
        Expense expense = Expense.builder()
                .user(user)
                .title(request.getTitle())
                .amount(request.getAmount())
                .category(request.getCategory())
                .customCategory(request.getCustomCategory())
                .expenseDate(request.getExpenseDate())
                .description(request.getDescription())
                .isRecurring(request.getIsRecurring())
                .recurringType(request.getRecurringType())
                .merchant(request.getMerchant())
                .paymentMethod(request.getPaymentMethod())
                .build();

        Expense saved = expenseRepository.save(expense);
        auditLogService.log(user, "CREATE", "Expense", saved.getId(), null,
                String.format("Expense added: %s ₹%.2f", saved.getTitle(), saved.getAmount()));

        // Check budget after adding expense
        budgetService.checkAndNotifyBudget(userId, request.getCategory(),
                request.getExpenseDate().getMonthValue(), request.getExpenseDate().getYear());

        return saved;
    }

    @Transactional
    public Expense updateExpense(Long userId, Long expenseId, ExpenseRequest request) {
        Expense expense = getExpenseForUser(userId, expenseId);
        String oldVal = String.format("Amount: %.2f, Title: %s", expense.getAmount(), expense.getTitle());

        expense.setTitle(request.getTitle());
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setCustomCategory(request.getCustomCategory());
        expense.setExpenseDate(request.getExpenseDate());
        expense.setDescription(request.getDescription());
        expense.setIsRecurring(request.getIsRecurring());
        expense.setRecurringType(request.getRecurringType());
        expense.setMerchant(request.getMerchant());
        expense.setPaymentMethod(request.getPaymentMethod());

        Expense saved = expenseRepository.save(expense);
        auditLogService.log(getUser(userId), "UPDATE", "Expense", expenseId, oldVal,
                String.format("Amount: %.2f, Title: %s", saved.getAmount(), saved.getTitle()), "Expense updated");
        return saved;
    }

    @Transactional
    public void deleteExpense(Long userId, Long expenseId) {
        Expense expense = getExpenseForUser(userId, expenseId);
        String oldVal = String.format("Amount: %.2f, Title: %s", expense.getAmount(), expense.getTitle());
        expenseRepository.delete(expense);
        auditLogService.log(getUser(userId), "DELETE", "Expense", expenseId, oldVal, "Expense deleted");
    }

    @Transactional
    public Expense updateReceiptPath(Long userId, Long expenseId, String receiptPath) {
        Expense expense = getExpenseForUser(userId, expenseId);
        expense.setReceiptPath(receiptPath);
        return expenseRepository.save(expense);
    }

    public Page<Expense> getAllExpenses(Long userId, Pageable pageable) {
        return expenseRepository.findByUserIdOrderByExpenseDateDesc(userId, pageable);
    }

    public List<Expense> getMonthlyExpenses(Long userId, int month, int year) {
        return expenseRepository.findByUserIdAndMonthAndYear(userId, month, year);
    }

    public Double getMonthlyTotal(Long userId, int month, int year) {
        Double total = expenseRepository.sumByUserIdAndMonthAndYear(userId, month, year);
        return total != null ? total : 0.0;
    }

    public Double getYearlyTotal(Long userId, int year) {
        Double total = expenseRepository.sumByUserIdAndYear(userId, year);
        return total != null ? total : 0.0;
    }

    public Map<String, Double> getCategoryBreakdown(Long userId, int month, int year) {
        List<Object[]> results = expenseRepository.sumByCategoryForMonth(userId, month, year);
        return results.stream().collect(Collectors.toMap(
                r -> r[0].toString(),
                r -> ((Number) r[1]).doubleValue()));
    }

    public Map<String, Double> getMonthlyTrend(Long userId, int year) {
        String[] months = { "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec" };
        List<Object[]> results = expenseRepository.monthlyTrendByYear(userId, year);
        return results.stream().collect(Collectors.toMap(
                r -> months[((Number) r[0]).intValue() - 1],
                r -> ((Number) r[1]).doubleValue()));
    }

    public List<Expense> getByDateRange(Long userId, LocalDate startDate, LocalDate endDate) {
        return expenseRepository.findByUserIdAndDateRange(userId, startDate, endDate);
    }

    public Double getCategoryMonthlyTotal(Long userId, Expense.ExpenseCategory category, int month, int year) {
        Double total = expenseRepository.sumByCategoryAndMonthAndYear(userId, category, month, year);
        return total != null ? total : 0.0;
    }

    private Expense getExpenseForUser(Long userId, Long expenseId) {
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense", "id", expenseId));
        if (!expense.getUser().getId().equals(userId)) {
            throw new BadRequestException("Access denied to this expense record");
        }
        return expense;
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }
}
