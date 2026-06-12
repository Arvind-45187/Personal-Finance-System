package com.wealthsync.config;

import com.wealthsync.entity.Role;
import com.wealthsync.entity.User;
import com.wealthsync.repository.RoleRepository;
import com.wealthsync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Set;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Initialize roles
        Role userRole = roleRepository.findByName(Role.RoleName.ROLE_USER)
                .orElseGet(() -> roleRepository.save(Role.builder()
                        .name(Role.RoleName.ROLE_USER).description("Standard user role").build()));

        Role adminRole = roleRepository.findByName(Role.RoleName.ROLE_ADMIN)
                .orElseGet(() -> roleRepository.save(Role.builder()
                        .name(Role.RoleName.ROLE_ADMIN).description("Administrator role").build()));

        // Create default admin user if not exists
        if (!userRepository.existsByUsername("admin")) {
            User admin = User.builder()
                    .username("admin")
                    .email("admin@wealthsync.com")
                    .password(passwordEncoder.encode("Admin@1234"))
                    .firstName("Personal Finance Management System")
                    .lastName("Admin")
                    .roles(Set.of(adminRole, userRole))
                    .themePreference("dark")
                    .currency("INR")
                    .isEnabled(true)
                    .build();
            userRepository.save(admin);
            log.info("✅ Default admin user created: admin / Admin@1234");
        }

        // Create demo user for testing
        if (!userRepository.existsByUsername("demo")) {
            User demo = User.builder()
                    .username("demo")
                    .email("demo@wealthsync.com")
                    .password(passwordEncoder.encode("Demo@1234"))
                    .firstName("Demo")
                    .lastName("User")
                    .roles(Set.of(userRole))
                    .themePreference("dark")
                    .currency("INR")
                    .isEnabled(true)
                    .build();
            userRepository.save(demo);
            log.info("✅ Demo user created: demo / Demo@1234");
        }

        log.info("✅ Personal Finance Management System data initialization complete");
    }
}
