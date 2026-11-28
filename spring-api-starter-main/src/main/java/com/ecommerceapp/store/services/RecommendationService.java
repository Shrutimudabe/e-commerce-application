package com.ecommerceapp.store.services;

import com.ecommerceapp.store.dtos.ProductResponseDto;
import com.ecommerceapp.store.entities.Product;
import com.ecommerceapp.store.entities.ProductInteraction;
import com.ecommerceapp.store.entities.ProductInteractionType;
import com.ecommerceapp.store.entities.User;

import com.ecommerceapp.store.repositories.ProductInteractionRepository;
import com.ecommerceapp.store.repositories.PopularProductProjection;
import com.ecommerceapp.store.repositories.CategoryInterestProjection;
import com.ecommerceapp.store.repositories.ProductRepository;
import com.ecommerceapp.store.repositories.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final ProductRepository productRepository;
    private final ProductInteractionRepository productInteractionRepository;
    private final UserRepository userRepository;

    // Similar products
    public List<ProductResponseDto> getSimilarProducts(Long productId) {

        Product currentProduct = productRepository.findById(productId)
                .orElseThrow(() ->
                        new RuntimeException("Product not found with ID: " + productId)
                );

        Long categoryId = currentProduct.getCategory().getId();

        List<Product> similarProducts =
                productRepository
                        .findTop8ByCategory_IdAndIdNotAndStockQuantityGreaterThan(
                                categoryId,
                                productId,
                                0
                        );

        return similarProducts.stream()
                .map(this::convertToDto)
                .toList();
    }

    // Popular products
    @Transactional(readOnly = true)
    public List<ProductResponseDto> getPopularProducts() {

        List<PopularProductProjection> popularProducts =
                productInteractionRepository.findPopularProducts();

        if (popularProducts.isEmpty()) {
            return List.of();
        }

        List<Long> productIds = popularProducts.stream()
                .map(PopularProductProjection::getProductId)
                .toList();

        Map<Long, Product> productMap = productRepository
                .findAllById(productIds)
                .stream()
                .collect(Collectors.toMap(
                        Product::getId,
                        Function.identity()
                ));

        return popularProducts.stream()
                .map(item -> productMap.get(item.getProductId()))
                .filter(product -> product != null)
                .map(this::convertToDto)
                .toList();
    }

    // Personalized recommendations
    @Transactional(readOnly = true)
    public List<ProductResponseDto> getPersonalizedRecommendations(String email) {

        // 1. Find logged-in customer
        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"
                        )
                );

        // 2. Get category interests for this customer
        List<CategoryInterestProjection> categoryInterests =
                productInteractionRepository.findCategoryInterestsByUserId(
                        user.getId()
                );

        if (categoryInterests.isEmpty()) {
            // New customer: return popular products as fallback
            return getPopularProducts();
        }

        // 3. Convert category interests into a score map
        Map<Long, Long> categoryScores = categoryInterests.stream()
                .collect(Collectors.toMap(
                        CategoryInterestProjection::getCategoryId,
                        CategoryInterestProjection::getInterestScore
                ));

        List<Long> categoryIds = categoryInterests.stream()
                .map(CategoryInterestProjection::getCategoryId)
                .toList();

        // 4. Find products already purchased by this customer
        Set<Long> purchasedProductIds =
                productInteractionRepository.findByUser_Id(user.getId())
                        .stream()
                        .filter(interaction ->
                                interaction.getInteractionType()
                                        == ProductInteractionType.PURCHASE
                        )
                        .map(interaction -> interaction.getProduct().getId())
                        .collect(Collectors.toSet());

        // 5. Get available products from interested categories
        List<Product> recommendedProducts =
                productRepository.findByCategory_IdInAndStockQuantityGreaterThan(
                        categoryIds,
                        0
                );

        // 6. Exclude purchased products and rank by category interest
        return recommendedProducts.stream()
                .filter(product ->
                        !purchasedProductIds.contains(product.getId())
                )
                .sorted((p1, p2) -> {
                    Long score1 = categoryScores.getOrDefault(
                            p1.getCategory().getId(), 0L
                    );

                    Long score2 = categoryScores.getOrDefault(
                            p2.getCategory().getId(), 0L
                    );

                    return score2.compareTo(score1);
                })
                .limit(12)
                .map(this::convertToDto)
                .toList();
    }

    // Convert Product entity into DTO
    private ProductResponseDto convertToDto(Product product) {

        return ProductResponseDto.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .categoryName(
                        product.getCategory() != null
                                ? product.getCategory().getName()
                                : null
                )
                .image(product.getImageUrl())
                .stockQuantity(product.getStockQuantity())
                .build();
    }
}