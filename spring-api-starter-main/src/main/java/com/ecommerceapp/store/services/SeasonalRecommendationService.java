
package com.ecommerceapp.store.services;

import com.ecommerceapp.store.dtos.ProductResponseDto;
import com.ecommerceapp.store.entities.Season;
import com.ecommerceapp.store.entities.SeasonalProductRecommendation;
import com.ecommerceapp.store.repositories.SeasonalRecommendationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SeasonalRecommendationService {

    private final SeasonalRecommendationRepository
            seasonalRecommendationRepository;

    // 1. Preparation recommendations
    public List<ProductResponseDto> getPreparationRecommendations(
            Season season) {

        List<Season> seasons = getMatchingSeasons(season);

        List<SeasonalProductRecommendation> recommendations =
                seasonalRecommendationRepository
                        .findByPreparationSeasonInAndActiveTrue(seasons);

        return convertToDto(recommendations);
    }

    // 2. Consumption recommendations
    public List<ProductResponseDto> getConsumptionRecommendations(
            Season season) {

        List<Season> seasons = getMatchingSeasons(season);

        List<SeasonalProductRecommendation> recommendations =
                seasonalRecommendationRepository
                        .findByConsumptionSeasonInAndActiveTrue(seasons);

        return convertToDto(recommendations);
    }

    // 3. Combined seasonal recommendations
    public List<ProductResponseDto> getSeasonalRecommendations(
            Season preparationSeason,
            Season consumptionSeason) {

        List<Season> preparationSeasons =
                getMatchingSeasons(preparationSeason);

        List<Season> consumptionSeasons =
                getMatchingSeasons(consumptionSeason);

        List<SeasonalProductRecommendation> recommendations =
                seasonalRecommendationRepository
                        .findByPreparationSeasonInAndConsumptionSeasonInAndActiveTrue(
                                preparationSeasons,
                                consumptionSeasons
                        );

        return convertToDto(recommendations);
    }

    // 4. Include YEAR_ROUND with the requested season
    private List<Season> getMatchingSeasons(Season season) {

        if (season == Season.YEAR_ROUND) {
            return List.of(Season.YEAR_ROUND);
        }

        return List.of(season, Season.YEAR_ROUND);
    }

    // 5. Convert recommendation entities into product DTOs
    private List<ProductResponseDto> convertToDto(
            List<SeasonalProductRecommendation> recommendations) {

        return recommendations.stream()
                .map(this::convertToDto)
                .toList();
    }

    // 6. Convert individual recommendation
    private ProductResponseDto convertToDto(
            SeasonalProductRecommendation recommendation) {

        var product = recommendation.getProduct();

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

    // Customer-facing: get recommendations matching either season
    public List<ProductResponseDto> getSeasonalRecommendations(Season season) {

        List<Season> matchingSeasons = getMatchingSeasons(season);

        // Products matching preparation season
        List<SeasonalProductRecommendation> preparationRecommendations =
                seasonalRecommendationRepository
                        .findByPreparationSeasonInAndActiveTrue(matchingSeasons);

        // Products matching consumption season
        List<SeasonalProductRecommendation> consumptionRecommendations =
                seasonalRecommendationRepository
                        .findByConsumptionSeasonInAndActiveTrue(matchingSeasons);

        // Combine both lists and remove duplicate products
        Map<Long, ProductResponseDto> uniqueProducts = new LinkedHashMap<>();

        preparationRecommendations.forEach(recommendation -> {
            ProductResponseDto product = convertToDto(recommendation);
            uniqueProducts.put(product.getId(), product);
        });

        consumptionRecommendations.forEach(recommendation -> {
            ProductResponseDto product = convertToDto(recommendation);
            uniqueProducts.put(product.getId(), product);
        });

        return List.copyOf(uniqueProducts.values());
    }
}
