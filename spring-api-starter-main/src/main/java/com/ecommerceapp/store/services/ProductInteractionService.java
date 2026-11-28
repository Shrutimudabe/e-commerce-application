
package com.ecommerceapp.store.services;

import com.ecommerceapp.store.entities.*;
import com.ecommerceapp.store.repositories.ProductInteractionRepository;
import com.ecommerceapp.store.repositories.ProductRepository;
import com.ecommerceapp.store.repositories.UserRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductInteractionService {

    private final ProductInteractionRepository interactionRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    // 1. Record product view
    public void recordProductViewByEmail(
            String email,
            Long productId) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"
                        )
                );

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product not found"
                        )
                );

        ProductInteraction interaction = ProductInteraction.builder()
                .user(user)
                .product(product)
                .interactionType(ProductInteractionType.VIEW)
                .quantity(1)
                .build();

        interactionRepository.save(interaction);
    }
    // 2. Record add-to-cart interaction
    public void recordAddToCart(
            Long userId,
            Long productId,
            Integer quantity) {

        validateQuantity(quantity);

        saveInteraction(
                userId,
                productId,
                ProductInteractionType.ADD_TO_CART,
                quantity
        );
    }

    // 3. Record successful purchase
    public void recordPurchase(
            Long userId,
            Long productId,
            Integer quantity) {

        validateQuantity(quantity);

        saveInteraction(
                userId,
                productId,
                ProductInteractionType.PURCHASE,
                quantity
        );
    }

    // Common method to save interactions
    private void saveInteraction(
            Long userId,
            Long productId,
            ProductInteractionType type,
            Integer quantity) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"
                        )
                );

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product not found"
                        )
                );

        ProductInteraction interaction = ProductInteraction.builder()
                .user(user)
                .product(product)
                .interactionType(type)
                .quantity(quantity)
                .build();

        interactionRepository.save(interaction);
    }

    private void validateQuantity(Integer quantity) {

        if (quantity == null || quantity <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be greater than zero"
            );
        }
    }
}
