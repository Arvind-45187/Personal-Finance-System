package com.wealthsync.service;

import com.wealthsync.dto.request.IncomeRequest;
import com.wealthsync.entity.Income;
import com.wealthsync.entity.User;
import com.wealthsync.exception.BadRequestException;
import com.wealthsync.exception.ResourceNotFoundException;
import com.wealthsync.repository.IncomeRepository;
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
public class IncomeService {

    private final IncomeRepository incomeRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional
    public Income addIncome(Long userId, IncomeRequest request) {
        User user = getUser(userId);
        Income income = Income.builder()
                .user(user)
                .source(request.getSource())
                .amount(request.getAmount())
                .category(request.getCategory())
                .incomeDate(request.getIncomeDate())
                .description(request.getDescription())
                .isRecurring(request.getIsRecurring())
                .recurringType(request.getRecurringType())
                .taxDeducted(request.getTaxDeducted() != null ? request.getTaxDeducted() : 0.0)
                .build();

        Income saved = incomeRepository.save(income);
        auditLogService.log(user, "CREATE", "Income", saved.getId(), null,
                String.format("Income added: %s ₹%.2f", saved.getSource(), saved.getAmount()));
        return saved;
    }

    @Transactional
    public Income updateIncome(Long userId, Long incomeId, IncomeRequest request) {
        Income income = getIncomeForUser(userId, incomeId);
        String oldVal = String.format("Amount: %.2f, Source: %s", income.getAmount(), income.getSource());

        income.setSource(request.getSource());
        income.setAmount(request.getAmount());
        income.setCategory(request.getCategory());
        income.setIncomeDate(request.getIncomeDate());
        income.setDescription(request.getDescription());
        income.setIsRecurring(request.getIsRecurring());
        income.setRecurringType(request.getRecurringType());
        income.setTaxDeducted(request.getTaxDeducted() != null ? request.getTaxDeducted() : 0.0);

        Income saved = incomeRepository.save(income);
        auditLogService.log(getUser(userId), "UPDATE", "Income", incomeId, oldVal,
                String.format("Amount: %.2f, Source: %s", saved.getAmount(), saved.getSource()),
                "Income updated");
        return saved;
    }

    @Transactional
    public void deleteIncome(Long userId, Long incomeId) {
        Income income = getIncomeForUser(userId, incomeId);
        String oldVal = String.format("Amount: %.2f, Source: %s", income.getAmount(), income.getSource());
        incomeRepository.delete(income);
        auditLogService.log(getUser(userId), "DELETE", "Income", incomeId, oldVal, "Income deleted");
    }

    public Page<Income> getAllIncomes(Long userId, Pageable pageable) {
        return incomeRepository.findByUserIdOrderByIncomeDateDesc(userId, pageable);
    }

    public List<Income> getMonthlyIncomes(Long userId, int month, int year) {
        return incomeRepository.findByUserIdAndMonthAndYear(userId, month, year);
    }

    public Double getMonthlyTotal(Long userId, int month, int year) {
        Double total = incomeRepository.sumByUserIdAndMonthAndYear(userId, month, year);
        return total != null ? total : 0.0;
    }

    public Double getYearlyTotal(Long userId, int year) {
        Double total = incomeRepository.sumByUserIdAndYear(userId, year);
        return total != null ? total : 0.0;
    }

    public Map<String, Double> getCategoryBreakdown(Long userId, int month, int year) {
        List<Object[]> results = incomeRepository.sumByCategoryForMonth(userId, month, year);
        return results.stream().collect(Collectors.toMap(
                r -> r[0].toString(),
                r -> ((Number) r[1]).doubleValue()));
    }

    public Map<String, Double> getMonthlyTrend(Long userId, int year) {
        String[] months = { "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec" };
        List<Object[]> results = incomeRepository.monthlyTrendByYear(userId, year);
        Map<String, Double> trend = results.stream().collect(Collectors.toMap(
                r -> months[((Number) r[0]).intValue() - 1],
                r -> ((Number) r[1]).doubleValue()));
        return trend;
    }

    public List<Income> getByDateRange(Long userId, LocalDate startDate, LocalDate endDate) {
        return incomeRepository.findByUserIdAndDateRange(userId, startDate, endDate);
    }

    private Income getIncomeForUser(Long userId, Long incomeId) {
        Income income = incomeRepository.findById(incomeId)
                .orElseThrow(() -> new ResourceNotFoundException("Income", "id", incomeId));
        if (!income.getUser().getId().equals(userId)) {
            throw new BadRequestException("Access denied to this income record");
        }
        return income;
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }
}
