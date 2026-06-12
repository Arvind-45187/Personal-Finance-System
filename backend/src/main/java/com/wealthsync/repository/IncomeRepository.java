package com.wealthsync.repository;

import com.wealthsync.entity.Income;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface IncomeRepository extends JpaRepository<Income, Long> {

    Page<Income> findByUserIdOrderByIncomeDateDesc(Long userId, Pageable pageable);

    @Query("SELECT i FROM Income i WHERE i.user.id = :userId AND MONTH(i.incomeDate) = :month AND YEAR(i.incomeDate) = :year ORDER BY i.incomeDate DESC")
    List<Income> findByUserIdAndMonthAndYear(@Param("userId") Long userId, @Param("month") int month,
            @Param("year") int year);

    @Query("SELECT SUM(i.amount) FROM Income i WHERE i.user.id = :userId AND MONTH(i.incomeDate) = :month AND YEAR(i.incomeDate) = :year")
    Double sumByUserIdAndMonthAndYear(@Param("userId") Long userId, @Param("month") int month, @Param("year") int year);

    @Query("SELECT SUM(i.amount) FROM Income i WHERE i.user.id = :userId AND YEAR(i.incomeDate) = :year")
    Double sumByUserIdAndYear(@Param("userId") Long userId, @Param("year") int year);

    @Query("SELECT i.category, SUM(i.amount) FROM Income i WHERE i.user.id = :userId AND MONTH(i.incomeDate) = :month AND YEAR(i.incomeDate) = :year GROUP BY i.category")
    List<Object[]> sumByCategoryForMonth(@Param("userId") Long userId, @Param("month") int month,
            @Param("year") int year);

    @Query("SELECT MONTH(i.incomeDate), SUM(i.amount) FROM Income i WHERE i.user.id = :userId AND YEAR(i.incomeDate) = :year GROUP BY MONTH(i.incomeDate)")
    List<Object[]> monthlyTrendByYear(@Param("userId") Long userId, @Param("year") int year);

    List<Income> findByUserIdAndIsRecurring(Long userId, Boolean isRecurring);

    @Query("SELECT i FROM Income i WHERE i.user.id = :userId AND i.incomeDate BETWEEN :startDate AND :endDate")
    List<Income> findByUserIdAndDateRange(@Param("userId") Long userId, @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);
}
