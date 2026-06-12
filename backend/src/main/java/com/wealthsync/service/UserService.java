package com.wealthsync.service;

import com.wealthsync.dto.response.UserResponse;
import com.wealthsync.entity.User;
import com.wealthsync.exception.BadRequestException;
import com.wealthsync.exception.ResourceNotFoundException;
import com.wealthsync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final FileStorageService fileStorageService;
    private final AuditLogService auditLogService;

    public UserResponse getProfile(Long userId) {
        User user = getUser(userId);
        return mapToResponse(user);
    }

    @Transactional
    public UserResponse updateProfile(Long userId, Map<String, Object> updates) {
        User user = getUser(userId);

        if (updates.containsKey("firstName"))
            user.setFirstName((String) updates.get("firstName"));
        if (updates.containsKey("lastName"))
            user.setLastName((String) updates.get("lastName"));
        if (updates.containsKey("phoneNumber"))
            user.setPhoneNumber((String) updates.get("phoneNumber"));
        if (updates.containsKey("themePreference"))
            user.setThemePreference((String) updates.get("themePreference"));
        if (updates.containsKey("currency"))
            user.setCurrency((String) updates.get("currency"));
        if (updates.containsKey("monthlyIncomeTarget")) {
            user.setMonthlyIncomeTarget(((Number) updates.get("monthlyIncomeTarget")).doubleValue());
        }
        if (updates.containsKey("monthlySavingTarget")) {
            user.setMonthlySavingTarget(((Number) updates.get("monthlySavingTarget")).doubleValue());
        }

        // Email update with uniqueness check
        if (updates.containsKey("email")) {
            String newEmail = (String) updates.get("email");
            if (!newEmail.equals(user.getEmail()) && userRepository.existsByEmail(newEmail)) {
                throw new BadRequestException("Email is already in use");
            }
            user.setEmail(newEmail);
        }

        User saved = userRepository.save(user);
        auditLogService.log(user, "UPDATE", "User", userId, null, "Profile updated");
        return mapToResponse(saved);
    }

    @Transactional
    public void changePassword(Long userId, String currentPassword, String newPassword) {
        User user = getUser(userId);
        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        auditLogService.log(user, "CHANGE_PASSWORD", "User", userId, null, "Password changed");
    }

    @Transactional
    public UserResponse uploadProfilePicture(Long userId, MultipartFile file) {
        User user = getUser(userId);
        if (user.getProfilePicturePath() != null) {
            fileStorageService.deleteFile(user.getProfilePicturePath());
        }
        String filePath = fileStorageService.storeProfilePicture(file);
        user.setProfilePicturePath(filePath);
        User saved = userRepository.save(user);
        return mapToResponse(saved);
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }

    private UserResponse mapToResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phoneNumber(user.getPhoneNumber())
                .profilePicturePath(user.getProfilePicturePath())
                .themePreference(user.getThemePreference())
                .currency(user.getCurrency())
                .monthlyIncomeTarget(user.getMonthlyIncomeTarget())
                .monthlySavingTarget(user.getMonthlySavingTarget())
                .roles(user.getRoles().stream().map(r -> r.getName().name()).collect(Collectors.toList()))
                .createdAt(user.getCreatedAt())
                .build();
    }
}
