package com.wealthsync.service;

import com.wealthsync.config.FileUploadProperties;
import com.wealthsync.exception.BadRequestException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class FileStorageService {

    private final FileUploadProperties fileUploadProperties;

    private final List<String> ALLOWED_IMAGE_TYPES = Arrays.asList(
            "image/jpeg", "image/png", "image/gif", "image/webp");
    private final List<String> ALLOWED_RECEIPT_TYPES = Arrays.asList(
            "image/jpeg", "image/png", "application/pdf");
    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

    public String storeProfilePicture(MultipartFile file) {
        validateFile(file, ALLOWED_IMAGE_TYPES);
        return storeFile(file, fileUploadProperties.getProfilePath(), "profile");
    }

    public String storeReceipt(MultipartFile file) {
        validateFile(file, ALLOWED_RECEIPT_TYPES);
        return storeFile(file, fileUploadProperties.getReceiptsPath(), "receipt");
    }

    private String storeFile(MultipartFile file, String directory, String prefix) {
        try {
            Path dirPath = Paths.get(directory);
            if (!Files.exists(dirPath)) {
                Files.createDirectories(dirPath);
            }

            String originalFilename = file.getOriginalFilename();
            String extension = originalFilename != null && originalFilename.contains(".")
                    ? originalFilename.substring(originalFilename.lastIndexOf("."))
                    : "";

            String fileName = prefix + "_" + UUID.randomUUID() + extension;
            Path targetPath = dirPath.resolve(fileName);

            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
            log.info("File stored: {}", targetPath);
            return directory + "/" + fileName;
        } catch (IOException ex) {
            throw new BadRequestException("Failed to store file: " + ex.getMessage());
        }
    }

    private void validateFile(MultipartFile file, List<String> allowedTypes) {
        if (file.isEmpty()) {
            throw new BadRequestException("Please select a file to upload");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new BadRequestException("File size exceeds maximum limit of 10MB");
        }
        if (!allowedTypes.contains(file.getContentType())) {
            throw new BadRequestException("File type not allowed. Allowed types: " + allowedTypes);
        }
    }

    public void deleteFile(String filePath) {
        try {
            Path path = Paths.get(filePath);
            Files.deleteIfExists(path);
        } catch (IOException ex) {
            log.error("Failed to delete file: {}", filePath, ex);
        }
    }
}
