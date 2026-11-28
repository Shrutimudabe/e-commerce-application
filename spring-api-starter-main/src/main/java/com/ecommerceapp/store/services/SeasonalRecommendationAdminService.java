
package com.ecommerceapp.store.services;

import com.ecommerceapp.store.dtos.SeasonalRecommendationAdminResponse;
import com.ecommerceapp.store.dtos.SeasonalRecommendationRequest;
import com.ecommerceapp.store.entities.Product;
import com.ecommerceapp.store.entities.SeasonalProductRecommendation;
import com.ecommerceapp.store.repositories.ProductRepository;
import com.ecommerceapp.store.repositories.SeasonalRecommendationRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SeasonalRecommendationAdminService {

    private final SeasonalRecommendationRepository seasonalRepository;
    private final ProductRepository productRepository;

    // CREATE seasonal assignment
    @Transactional
    public SeasonalRecommendationAdminResponse create(
            SeasonalRecommendationRequest request) {

        if (seasonalRepository.existsByProduct_Id(request.getProductId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This product already has a seasonal assignment"
            );
        }

        Product product = getProduct(request.getProductId());

        SeasonalProductRecommendation recommendation =
                SeasonalProductRecommendation.builder()
                        .product(product)
                        .preparationSeason(request.getPreparationSeason())
                        .consumptionSeason(request.getConsumptionSeason())
                        .preparationReason(request.getPreparationReason())
                        .consumptionReason(request.getConsumptionReason())
                        .active(request.getActive() == null || request.getActive())
                        .build();

        SeasonalProductRecommendation saved =
                seasonalRepository.save(recommendation);

        return convertToResponse(saved);
    }

    // GET all seasonal assignments
    @Transactional(readOnly = true)
    public List<SeasonalRecommendationAdminResponse> getAll() {

        return seasonalRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // GET assignment by ID
    @Transactional(readOnly = true)
    public SeasonalRecommendationAdminResponse getById(Long id) {

        SeasonalProductRecommendation recommendation = getRecommendation(id);

        return convertToResponse(recommendation);
    }

    // UPDATE seasonal assignment
    @Transactional
    public SeasonalRecommendationAdminResponse update(
            Long id,
            SeasonalRecommendationRequest request) {

        SeasonalProductRecommendation recommendation = getRecommendation(id);

        Product product = getProduct(request.getProductId());

        boolean duplicateExists =
                seasonalRepository.existsByProduct_IdAndIdNot(
                        request.getProductId(),
                        id
                );

        if (duplicateExists) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This product already has another seasonal assignment"
            );
        }

        recommendation.setProduct(product);
        recommendation.setPreparationSeason(request.getPreparationSeason());
        recommendation.setConsumptionSeason(request.getConsumptionSeason());
        recommendation.setPreparationReason(request.getPreparationReason());
        recommendation.setConsumptionReason(request.getConsumptionReason());

        if (request.getActive() != null) {
            recommendation.setActive(request.getActive());
        }

        SeasonalProductRecommendation updated =
                seasonalRepository.save(recommendation);

        return convertToResponse(updated);
    }

    // DELETE seasonal assignment
    @Transactional
    public void delete(Long id) {

        SeasonalProductRecommendation recommendation = getRecommendation(id);

        seasonalRepository.delete(recommendation);
    }

    private Product getProduct(Long productId) {

        return productRepository.findById(productId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product not found with ID: " + productId
                        )
                );
    }

    private SeasonalProductRecommendation getRecommendation(Long id) {

        return seasonalRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Seasonal recommendation not found with ID: " + id
                        )
                );
    }

    private SeasonalRecommendationAdminResponse convertToResponse(
            SeasonalProductRecommendation recommendation) {

        return SeasonalRecommendationAdminResponse.builder()
                .id(recommendation.getId())
                .productId(recommendation.getProduct().getId())
                .productName(recommendation.getProduct().getName())
                .preparationSeason(recommendation.getPreparationSeason())
                .consumptionSeason(recommendation.getConsumptionSeason())
                .preparationReason(recommendation.getPreparationReason())
                .consumptionReason(recommendation.getConsumptionReason())
                .active(recommendation.isActive())
                .createdAt(recommendation.getCreatedAt())
                .updatedAt(recommendation.getUpdatedAt())
                .build();
    }
}
