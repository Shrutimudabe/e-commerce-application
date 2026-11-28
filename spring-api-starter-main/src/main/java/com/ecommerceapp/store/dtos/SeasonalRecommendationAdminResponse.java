
package com.ecommerceapp.store.dtos;

import com.ecommerceapp.store.entities.Season;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class SeasonalRecommendationAdminResponse {

    private Long id;

    private Long productId;
    private String productName;

    private Season preparationSeason;
    private Season consumptionSeason;

    private String preparationReason;
    private String consumptionReason;

    private boolean active;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
