package com.ecommerceapp.store.repositories;


public interface PopularProductProjection {

    Long getProductId();

    Long getPopularityScore();
}