package com.wealthsync.controller;

import com.wealthsync.dto.response.ApiResponse;
import com.wealthsync.dto.response.DashboardResponse;
import com.wealthsync.security.UserPrincipal;
import com.wealthsync.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Financial dashboard analytics")
@SecurityRequirement(name = "bearerAuth")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    @Operation(summary = "Get complete dashboard data")
    public ResponseEntity<ApiResponse<DashboardResponse>> getDashboard(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        DashboardResponse response = dashboardService.getDashboard(userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
