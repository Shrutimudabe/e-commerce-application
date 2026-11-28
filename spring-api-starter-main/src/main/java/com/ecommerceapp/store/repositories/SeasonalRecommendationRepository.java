
package com.ecommerceapp.store.repositories;

import com.ecommerceapp.store.entities.Season;
import com.ecommerceapp.store.entities.SeasonalProductRecommendation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SeasonalRecommendationRepository
        extends JpaRepository<SeasonalProductRecommendation, Long> {

    // Find active products by preparation season(s)
    List<SeasonalProductRecommendation>
    findByPreparationSeasonInAndActiveTrue(
            List<Season> seasons
    );

    // Find active products by consumption season(s)
    List<SeasonalProductRecommendation>
    findByConsumptionSeasonInAndActiveTrue(
            List<Season> seasons
    );

    // Find active products matching both preparation and consumption seasons
    List<SeasonalProductRecommendation>
    findByPreparationSeasonInAndConsumptionSeasonInAndActiveTrue(
            List<Season> preparationSeasons,
            List<Season> consumptionSeasons
    );

    // Find recommendations associated with a particular product
    List<SeasonalProductRecommendation>
    findByProduct_Id(Long productId);


    boolean existsByProduct_Id(Long productId);

    boolean existsByProduct_IdAndIdNot(Long productId, Long id);

}
