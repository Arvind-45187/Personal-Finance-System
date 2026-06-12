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
@Table(name = "incomes", indexes = {
        @Index(name = "idx_income_user", columnList = "user_id"),
        @Index(name = "idx_income_date", columnList = "income_date")
})
@EntityListeners(AuditingEntityListener.class)
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Income {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore
    private User user;

    @Column(nullable = false, length = 100)
    private String source;

    @Column(nullable = false)
    private Double amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private IncomeCategory category;

    @Column(name = "income_date", nullable = false)
    private LocalDate incomeDate;

    @Column(length = 500)
    private String description;

    @Column(name = "is_recurring")
    @Builder.Default
    private Boolean isRecurring = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "recurring_type", length = 20)
    private RecurringType recurringType;

    @Column(name = "tax_deducted")
    @Builder.Default
    private Double taxDeducted = 0.0;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum IncomeCategory {
        SALARY, FREELANCE, BUSINESS, INVESTMENT, RENTAL, BONUS, GIFT, OTHER
    }

    public enum RecurringType {
        DAILY, WEEKLY, MONTHLY, QUARTERLY, YEARLY
    }
}
