
package com.ecommerceapp.store.services.Impl;

import com.ecommerceapp.store.services.FileService;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class FileServiceImpl implements FileService {

    private final Path uploadPath = Paths.get(
            System.getProperty("user.dir"),
            "uploads"
    ).toAbsolutePath().normalize();

    @Override
    public String uploadFile(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Image is empty");
        }

        String originalName = Paths.get(
                file.getOriginalFilename() == null
                        ? "image"
                        : file.getOriginalFilename()
        ).getFileName().toString();

        String fileName = UUID.randomUUID()
                + "_" + originalName;

        try {
            Files.createDirectories(uploadPath);

            Path destination = uploadPath.resolve(fileName)
                    .normalize();

            if (!destination.startsWith(uploadPath)) {
                throw new IllegalArgumentException("Invalid filename");
            }

            file.transferTo(destination);

        } catch (IOException e) {
            throw new RuntimeException("File upload failed", e);
        }

        return "/uploads/" + fileName;
    }
}
