package com.wealthsync.repository;

import com.wealthsync.entity.FinancialGoal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface FinancialGoalRepository extends JpaRepository<FinancialGoal, Long> {
    List<FinancialGoal> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<FinancialGoal> findByUserIdAndStatus(Long userId, FinancialGoal.GoalStatus status);

    @Query("SELECT g FROM FinancialGoal g WHERE g.user.id = :userId AND g.targetDate <= :date AND g.status = 'IN_PROGRESS'")
    List<FinancialGoal> findUpcomingDeadlines(@Param("userId") Long userId, @Param("date") LocalDate date);

    @Query("SELECT COUNT(g) FROM FinancialGoal g WHERE g.user.id = :userId AND g.status = 'ACHIEVED'")
    Long countAchievedGoals(@Param("userId") Long userId);
}
