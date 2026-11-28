
package com.ecommerceapp.store.dtos;

import com.ecommerceapp.store.entities.Season;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SeasonalRecommendationRequest {

    @NotNull
    private Long productId;

    @NotNull
    private Season preparationSeason;

    @NotNull
    private Season consumptionSeason;

    private String preparationReason;

    private String consumptionReason;

    private Boolean active;
}
