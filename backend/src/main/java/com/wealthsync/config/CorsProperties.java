package com.wealthsync.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import java.util.List;

@Configuration
@ConfigurationProperties(prefix = "cors")
@Data
public class CorsProperties {
    /**
     * Comma-separated list of allowed origins or a List<String>
     */
    private List<String> allowedOrigins;
}
