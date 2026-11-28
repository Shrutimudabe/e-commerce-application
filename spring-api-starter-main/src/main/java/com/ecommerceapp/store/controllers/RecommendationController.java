package com.ecommerceapp.store.controllers;

import com.ecommerceapp.store.dtos.ProductResponseDto;
import com.ecommerceapp.store.services.RecommendationService;

import lombok.RequiredArgsConstructor;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recommendations")
@RequiredArgsConstructor
public class RecommendationController {

    private final RecommendationService recommendationService;

    // Similar products
    @GetMapping("/similar/{productId}")
    public List<ProductResponseDto> getSimilarProducts(
            @PathVariable Long productId) {

        return recommendationService.getSimilarProducts(productId);
    }

    // Popular products
    @GetMapping("/popular")
    public List<ProductResponseDto> getPopularProducts() {

        return recommendationService.getPopularProducts();
    }

    // Personalized products
    @GetMapping("/personalized")
    public List<ProductResponseDto> getPersonalizedRecommendations(
            Authentication authentication) {

        return recommendationService.getPersonalizedRecommendations(
                authentication.getName()
        );
    }
}