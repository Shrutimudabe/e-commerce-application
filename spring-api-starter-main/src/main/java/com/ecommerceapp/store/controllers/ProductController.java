
package com.ecommerceapp.store.controllers;

import com.ecommerceapp.store.dtos.ProductRequestDto;
import com.ecommerceapp.store.dtos.ProductResponseDto;
import com.ecommerceapp.store.services.ProductService;
import com.ecommerceapp.store.services.ProductInteractionService;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final ProductInteractionService productInteractionService;

    @PostMapping(consumes = "multipart/form-data")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProductResponseDto> createProduct(
            @RequestPart("data") String data,
            @RequestPart(value = "image", required = false) MultipartFile image) {

        try {
            ObjectMapper objectMapper = new ObjectMapper();

            ProductRequestDto request =
                    objectMapper.readValue(data, ProductRequestDto.class);

            request.setImage(image);

            return ResponseEntity.ok(productService.createProduct(request));

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Product creation failed: " + e.getMessage(), e);
        }
    }

    // Get product and record VIEW interaction
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public ResponseEntity<ProductResponseDto> getProduct(
            @PathVariable Long id,
            Authentication authentication) {
        System.out.println("Product requested: " + id);
        System.out.println("Authenticated user: " + authentication.getName());
        ProductResponseDto product = productService.getProductById(id);

        try {
            String email = authentication.getName();

            productInteractionService.recordProductViewByEmail(email, id);
            System.out.println("Product view recorded successfully!");
        } catch (NumberFormatException e) {
            // Authentication principal is not a numeric user ID.
            // Product details should still load.
            System.out.println(
                    "View tracking skipped: principal is not a numeric user ID"
            );
        }

        return ResponseEntity.ok(product);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public ResponseEntity<Page<ProductResponseDto>> getProducts(
            Pageable pageable) {

        System.out.println("Page: " + pageable.getPageNumber());

        return ResponseEntity.ok(productService.getProducts(pageable));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProductResponseDto> updateProduct(
            @PathVariable Long id,
            @RequestBody ProductRequestDto request) {

        return ResponseEntity.ok(productService.updateProduct(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteProduct(@PathVariable Long id) {

        productService.deleteProduct(id);

        return ResponseEntity.ok("Product deleted successfully");
    }
}
