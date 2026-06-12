package com.wealthsync.service;

import com.wealthsync.dto.request.GoalRequest;
import com.wealthsync.entity.FinancialGoal;
import com.wealthsync.entity.Notification;
import com.wealthsync.entity.User;
import com.wealthsync.exception.BadRequestException;
import com.wealthsync.exception.ResourceNotFoundException;
import com.wealthsync.repository.FinancialGoalRepository;
import com.wealthsync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class GoalService {

    private final FinancialGoalRepository goalRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    @Transactional
    public FinancialGoal createGoal(Long userId, GoalRequest request) {
        User user = getUser(userId);
        FinancialGoal goal = FinancialGoal.builder()
                .user(user)
                .title(request.getTitle())
                .description(request.getDescription())
                .goalType(request.getGoalType())
                .targetAmount(request.getTargetAmount())
                .currentAmount(request.getCurrentAmount() != null ? request.getCurrentAmount() : 0.0)
                .targetDate(request.getTargetDate())
                .priority(request.getPriority())
                .iconEmoji(request.getIconEmoji())
                .colorCode(request.getColorCode())
                .status(FinancialGoal.GoalStatus.IN_PROGRESS)
                .build();

        FinancialGoal saved = goalRepository.save(goal);
        auditLogService.log(user, "CREATE", "FinancialGoal", saved.getId(), null,
                String.format("Goal created: %s (₹%.2f)", saved.getTitle(), saved.getTargetAmount()));
        return saved;
    }

    @Transactional
    public FinancialGoal updateGoal(Long userId, Long goalId, GoalRequest request) {
        FinancialGoal goal = getGoalForUser(userId, goalId);
        goal.setTitle(request.getTitle());
        goal.setDescription(request.getDescription());
        goal.setGoalType(request.getGoalType());
        goal.setTargetAmount(request.getTargetAmount());
        goal.setTargetDate(request.getTargetDate());
        goal.setPriority(request.getPriority());
        goal.setIconEmoji(request.getIconEmoji());
        goal.setColorCode(request.getColorCode());
        return goalRepository.save(goal);
    }

    @Transactional
    public FinancialGoal addContribution(Long userId, Long goalId, Double amount) {
        FinancialGoal goal = getGoalForUser(userId, goalId);
        if (amount <= 0)
            throw new BadRequestException("Contribution amount must be positive");

        double newAmount = goal.getCurrentAmount() + amount;
        goal.setCurrentAmount(newAmount);

        if (newAmount >= goal.getTargetAmount()) {
            goal.setStatus(FinancialGoal.GoalStatus.ACHIEVED);
            notificationService.createNotification(userId,
                    "🎉 Goal Achieved!",
                    String.format("Congratulations! You've achieved your goal: %s", goal.getTitle()),
                    Notification.NotificationType.GOAL_ACHIEVED, Notification.Priority.HIGH);
        } else {
            double progress = goal.getProgressPercentage();
            if (progress >= 50 && progress < 51) {
                notificationService.createNotification(userId,
                        "🏆 Halfway There!",
                        String.format("You're 50%% of the way to your goal: %s", goal.getTitle()),
                        Notification.NotificationType.GOAL_MILESTONE, Notification.Priority.NORMAL);
            }
        }

        auditLogService.log(getUser(userId), "UPDATE", "FinancialGoal", goalId, null,
                String.format("Contribution ₹%.2f added to goal: %s", amount, goal.getTitle()));
        return goalRepository.save(goal);
    }

    @Transactional
    public void deleteGoal(Long userId, Long goalId) {
        FinancialGoal goal = getGoalForUser(userId, goalId);
        goalRepository.delete(goal);
    }

    public List<FinancialGoal> getAllGoals(Long userId) {
        return goalRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<FinancialGoal> getGoalsByStatus(Long userId, FinancialGoal.GoalStatus status) {
        return goalRepository.findByUserIdAndStatus(userId, status);
    }

    private FinancialGoal getGoalForUser(Long userId, Long goalId) {
        FinancialGoal goal = goalRepository.findById(goalId)
                .orElseThrow(() -> new ResourceNotFoundException("FinancialGoal", "id", goalId));
        if (!goal.getUser().getId().equals(userId)) {
            throw new BadRequestException("Access denied to this goal");
        }
        return goal;
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }
}
