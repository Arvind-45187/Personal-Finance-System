package com.wealthsync.service;

import com.wealthsync.dto.request.LoginRequest;
import com.wealthsync.dto.request.RegisterRequest;
import com.wealthsync.dto.response.AuthResponse;
import com.wealthsync.dto.response.UserResponse;
import com.wealthsync.entity.Role;
import com.wealthsync.entity.User;
import com.wealthsync.exception.BadRequestException;
import com.wealthsync.repository.RoleRepository;
import com.wealthsync.repository.UserRepository;
import com.wealthsync.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

        private final UserRepository userRepository;
        private final RoleRepository roleRepository;
        private final PasswordEncoder passwordEncoder;
        private final AuthenticationManager authenticationManager;
        private final JwtTokenProvider jwtTokenProvider;
        private final AuditLogService auditLogService;
        private final NotificationService notificationService;

        @Transactional
        public AuthResponse register(RegisterRequest request) {
                if (userRepository.existsByUsername(request.getUsername())) {
                        throw new BadRequestException("Username '" + request.getUsername() + "' is already taken");
                }
                if (userRepository.existsByEmail(request.getEmail())) {
                        throw new BadRequestException(
                                        "An account with email '" + request.getEmail() + "' already exists");
                }

                Role userRole = roleRepository.findByName(Role.RoleName.ROLE_USER)
                                .orElseGet(() -> roleRepository.save(Role.builder()
                                                .name(Role.RoleName.ROLE_USER)
                                                .description("Standard user role")
                                                .build()));

                User user = User.builder()
                                .username(request.getUsername())
                                .email(request.getEmail())
                                .password(passwordEncoder.encode(request.getPassword()))
                                .firstName(request.getFirstName())
                                .lastName(request.getLastName())
                                .phoneNumber(request.getPhoneNumber())
                                .roles(Collections.singleton(userRole))
                                .themePreference("dark")
                                .currency("INR")
                                .isEnabled(true)
                                .build();

                User savedUser = userRepository.save(user);
                auditLogService.log(savedUser, "REGISTER", "User", savedUser.getId(), null,
                                "User registered successfully");

                Authentication authentication = authenticationManager.authenticate(
                                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));

                SecurityContextHolder.getContext().setAuthentication(authentication);
                String accessToken = jwtTokenProvider.generateToken(authentication);
                String refreshToken = jwtTokenProvider.generateRefreshToken(request.getUsername());

                log.info("New user registered: {}", savedUser.getUsername());

                // Notify admins about the new user
                List<User> admins = userRepository.findByRoles_Name(Role.RoleName.ROLE_ADMIN);
                for (User admin : admins) {
                        notificationService.createNotification(
                                        admin.getId(),
                                        "New User Registration",
                                        "A new user '" + savedUser.getUsername() + "' has joined Personal Finance Management System.",
                                        com.wealthsync.entity.Notification.NotificationType.SYSTEM,
                                        com.wealthsync.entity.Notification.Priority.NORMAL);
                }

                return AuthResponse.builder()
                                .accessToken(accessToken)
                                .refreshToken(refreshToken)
                                .tokenType("Bearer")
                                .expiresIn(jwtTokenProvider.getExpirationMillis())
                                .user(mapToUserResponse(savedUser))
                                .build();
        }

        public AuthResponse login(LoginRequest request) {
                Authentication authentication = authenticationManager.authenticate(
                                new UsernamePasswordAuthenticationToken(request.getUsernameOrEmail(),
                                                request.getPassword()));

                SecurityContextHolder.getContext().setAuthentication(authentication);
                String accessToken = jwtTokenProvider.generateToken(authentication);
                String username = authentication.getName();
                String refreshToken = jwtTokenProvider.generateRefreshToken(username);

                User user = userRepository.findByUsernameOrEmail(username, username).orElseThrow();
                auditLogService.log(user, "LOGIN", "User", user.getId(), null, "User logged in");

                log.info("User logged in: {}", username);

                return AuthResponse.builder()
                                .accessToken(accessToken)
                                .refreshToken(refreshToken)
                                .tokenType("Bearer")
                                .expiresIn(jwtTokenProvider.getExpirationMillis())
                                .user(mapToUserResponse(user))
                                .build();
        }

        public AuthResponse refreshToken(String refreshToken) {
                if (!jwtTokenProvider.validateToken(refreshToken)) {
                        throw new BadRequestException("Invalid or expired refresh token");
                }
                String username = jwtTokenProvider.getUsernameFromToken(refreshToken);
                String newAccessToken = jwtTokenProvider.generateTokenFromUsername(username);
                String newRefreshToken = jwtTokenProvider.generateRefreshToken(username);

                User user = userRepository.findByUsernameOrEmail(username, username).orElseThrow();

                return AuthResponse.builder()
                                .accessToken(newAccessToken)
                                .refreshToken(newRefreshToken)
                                .tokenType("Bearer")
                                .expiresIn(jwtTokenProvider.getExpirationMillis())
                                .user(mapToUserResponse(user))
                                .build();
        }

        public void logout() {
                try {
                        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
                        if (authentication != null && authentication.isAuthenticated()) {
                                String username = authentication.getName();
                                User user = userRepository.findByUsernameOrEmail(username, username).orElseThrow();
                                auditLogService.log(user, "LOGOUT", "User", user.getId(), null, "User logged out");
                                log.info("User logged out: {}", username);
                        }
                } catch (Exception e) {
                        log.warn("Error tracking logout activity: {}", e.getMessage());
                }
        }

        public UserResponse mapToUserResponse(User user) {
                List<String> roles = user.getRoles().stream()
                                .map(role -> role.getName().name())
                                .collect(Collectors.toList());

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
                                .roles(roles)
                                .createdAt(user.getCreatedAt())
                                .build();
        }
}
