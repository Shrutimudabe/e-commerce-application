package com.ecommerceapp.store.repositories;

import com.ecommerceapp.store.entities.Product;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Page;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    Page<Product> findAll(Pageable pageable);

    List<Product> findTop8ByCategory_IdAndIdNotAndStockQuantityGreaterThan(
            Long categoryId,
            Long productId,
            Integer stockQuantity
    );

    List<Product> findByCategory_IdInAndStockQuantityGreaterThan(
            List<Long> categoryIds,
            Integer stockQuantity
    );
}