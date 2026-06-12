package com.wealthsync.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "file.upload")
@Data
public class FileUploadProperties {
    /**
     * Base path for file uploads
     */
    private String basePath;

    /**
     * Path for profile pictures
     */
    private String profilePath;

    /**
     * Path for receipts
     */
    private String receiptsPath;
}
