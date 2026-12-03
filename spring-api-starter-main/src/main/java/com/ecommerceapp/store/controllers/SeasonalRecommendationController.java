
package com.ecommerceapp.store.controllers;

import com.ecommerceapp.store.dtos.ProductResponseDto;
import com.ecommerceapp.store.entities.Season;
import com.ecommerceapp.store.services.SeasonalRecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recommendations/seasonal")
@RequiredArgsConstructor
public class SeasonalRecommendationController {

    private final SeasonalRecommendationService
            seasonalRecommendationService;

    @GetMapping("/current/{season}")
    public List<ProductResponseDto> getCurrentSeasonRecommendations(
            @PathVariable Season season) {

        return seasonalRecommendationService
                .getSeasonalRecommendations(season);
    }

    // Preparation recommendations
    @GetMapping("/preparation/{season}")
    public List<ProductResponseDto> getPreparationRecommendations(
            @PathVariable Season season) {

        return seasonalRecommendationService
                .getPreparationRecommendations(season);
    }

    // Consumption recommendations
    @GetMapping("/consumption/{season}")
    public List<ProductResponseDto> getConsumptionRecommendations(
            @PathVariable Season season) {

        return seasonalRecommendationService
                .getConsumptionRecommendations(season);
    }

    // Combined preparation and consumption recommendations
    @GetMapping
    public List<ProductResponseDto> getSeasonalRecommendations(
            @RequestParam Season preparationSeason,
            @RequestParam Season consumptionSeason) {

        return seasonalRecommendationService
                .getSeasonalRecommendations(
                        preparationSeason,
                        consumptionSeason
                );
    }
}
