package com.wealthsync.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String username;
    private String email;
    private String firstName;
    private String lastName;
    private String phoneNumber;
    private String profilePicturePath;
    private String themePreference;
    private String currency;
    private Double monthlyIncomeTarget;
    private Double monthlySavingTarget;
    private List<String> roles;
    private LocalDateTime createdAt;
}
