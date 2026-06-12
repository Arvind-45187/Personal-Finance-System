package com.wealthsync.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "jwt")
@Data
public class JwtProperties {
    /**
     * Secret key for signing tokens
     */
    private String secret;

    /**
     * Access token expiration in milliseconds
     */
    private long expiration;

    /**
     * Refresh token expiration in milliseconds
     */
    private long refreshExpiration;
}
