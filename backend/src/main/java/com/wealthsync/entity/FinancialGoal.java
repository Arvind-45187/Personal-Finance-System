package com.wealthsync.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "financial_goals", indexes = {
        @Index(name = "idx_goal_user", columnList = "user_id")
})
@EntityListeners(AuditingEntityListener.class)
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FinancialGoal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore
    private User user;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(length = 500)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "goal_type", length = 30)
    private GoalType goalType;

    @Column(name = "target_amount", nullable = false)
    private Double targetAmount;

    @Column(name = "current_amount")
    @Builder.Default
    private Double currentAmount = 0.0;

    @Column(name = "target_date")
    private LocalDate targetDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 20)
    @Builder.Default
    private GoalStatus status = GoalStatus.IN_PROGRESS;

    @Column(name = "priority", length = 10)
    @Builder.Default
    private String priority = "MEDIUM";

    @Column(name = "icon_emoji", length = 10)
    private String iconEmoji;

    @Column(name = "color_code", length = 10)
    private String colorCode;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum GoalType {
        BUY_CAR, BUY_HOUSE, EMERGENCY_FUND, VACATION, INVESTMENT,
        EDUCATION, RETIREMENT, WEDDING, GADGET, DEBT_PAYMENT, CUSTOM
    }

    public enum GoalStatus {
        NOT_STARTED, IN_PROGRESS, ACHIEVED, ABANDONED
    }

    public double getProgressPercentage() {
        if (targetAmount == null || targetAmount == 0)
            return 0;
        return Math.min(100, (currentAmount / targetAmount) * 100);
    }
}
