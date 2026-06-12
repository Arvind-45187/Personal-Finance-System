package com.wealthsync;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableCaching
@EnableJpaAuditing
@EnableScheduling
@ConfigurationPropertiesScan
public class WealthSyncApplication {
    public static void main(String[] args) {
        SpringApplication.run(WealthSyncApplication.class, args);
        System.out.println("===========================================");
        System.out.println("  Personal Finance Management System Backend Started Successfully! ");
        System.out.println("  Swagger UI: http://localhost:8080/swagger-ui.html");
        System.out.println("  H2 Console: http://localhost:8080/h2-console");
        System.out.println("===========================================");
    }
}
