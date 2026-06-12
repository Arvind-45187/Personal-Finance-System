package com.wealthsync.repository;

import com.wealthsync.entity.Budget;
import com.wealthsync.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {
    List<Budget> findByUserIdAndBudgetMonthAndBudgetYear(Long userId, int month, int year);

    Optional<Budget> findByUserIdAndCategoryAndBudgetMonthAndBudgetYear(Long userId, Expense.ExpenseCategory category,
            int month, int year);

    Optional<Budget> findByUserIdAndIsOverallBudgetTrueAndBudgetMonthAndBudgetYear(Long userId, int month, int year);

    List<Budget> findByUserId(Long userId);
}
