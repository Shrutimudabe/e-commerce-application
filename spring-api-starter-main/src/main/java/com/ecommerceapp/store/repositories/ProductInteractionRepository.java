
package com.ecommerceapp.store.repositories;

import com.ecommerceapp.store.entities.ProductInteraction;
import com.ecommerceapp.store.entities.ProductInteractionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductInteractionRepository
        extends JpaRepository<ProductInteraction, Long> {

    // Get all interactions for a product
    List<ProductInteraction> findByProduct_Id(Long productId);

    // Get interactions for a particular user
    List<ProductInteraction> findByUser_Id(Long userId);

    // Count interactions by product and type
    long countByProduct_IdAndInteractionType(
            Long productId,
            ProductInteractionType interactionType
    );

    // Count interactions of a particular type
    long countByInteractionType(
            ProductInteractionType interactionType
    );
    @Query("""
    SELECT
        pi.product.id AS productId,
        SUM(
            CASE
                WHEN pi.interactionType = com.ecommerceapp.store.entities.ProductInteractionType.VIEW
                    THEN 1
                WHEN pi.interactionType = com.ecommerceapp.store.entities.ProductInteractionType.ADD_TO_CART
                    THEN 3
                WHEN pi.interactionType = com.ecommerceapp.store.entities.ProductInteractionType.PURCHASE
                    THEN 5
                ELSE 0
            END
        ) AS popularityScore
    FROM ProductInteraction pi
    WHERE pi.product.stockQuantity > 0
    GROUP BY pi.product.id
    ORDER BY popularityScore DESC
    """)
    List<PopularProductProjection> findPopularProducts();

    @Query("""
    SELECT
        pi.product.category.id AS categoryId,
        SUM(
            CASE
                WHEN pi.interactionType =
                    com.ecommerceapp.store.entities.ProductInteractionType.VIEW
                    THEN 1
                WHEN pi.interactionType =
                    com.ecommerceapp.store.entities.ProductInteractionType.ADD_TO_CART
                    THEN 3
                WHEN pi.interactionType =
                    com.ecommerceapp.store.entities.ProductInteractionType.PURCHASE
                    THEN 5
                ELSE 0
            END * pi.quantity
        ) AS interestScore
    FROM ProductInteraction pi
    WHERE pi.user.id = :userId
    GROUP BY pi.product.category.id
    ORDER BY interestScore DESC
    """)
    List<CategoryInterestProjection> findCategoryInterestsByUserId(
            @Param("userId") Long userId
    );
}
