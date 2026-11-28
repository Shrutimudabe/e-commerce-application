
package com.ecommerceapp.store.services.Impl;

import com.ecommerceapp.store.entities.CartItem;
import com.ecommerceapp.store.entities.Product;
import com.ecommerceapp.store.entities.User;

import com.ecommerceapp.store.repositories.CartRepository;
import com.ecommerceapp.store.repositories.ProductRepository;

import com.ecommerceapp.store.services.CartService;
import com.ecommerceapp.store.services.ProductInteractionService;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private final ProductRepository productRepository;
    private final CartRepository cartRepository;
    private final ProductInteractionService productInteractionService;

    // 1. Add product to cart and track interaction
    @Override
    @Transactional
    public CartItem addToCart(User user, Long productId, int quantity) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new RuntimeException("Product not found"));

        if (quantity <= 0) {
            throw new RuntimeException("Quantity must be at least 1");
        }

        if (quantity > product.getStockQuantity()) {
            throw new RuntimeException("Insufficient stock available");
        }

        Optional<CartItem> existing =
                cartRepository.findByUserAndProduct(user, product);

        CartItem savedItem;

        if (existing.isPresent()) {

            CartItem item = existing.get();

            int newQuantity = item.getQuantity() + quantity;

            // Validate the updated total quantity
            if (newQuantity > product.getStockQuantity()) {
                throw new RuntimeException("Insufficient stock available");
            }

            item.setQuantity(newQuantity);

            savedItem = cartRepository.save(item);

        } else {

            CartItem cartItem = CartItem.builder()
                    .user(user)
                    .product(product)
                    .quantity(quantity)
                    .build();

            savedItem = cartRepository.save(cartItem);
        }

        // Record ADD_TO_CART interaction after successful cart save
        productInteractionService.recordAddToCart(
                user.getId(),
                productId,
                quantity
        );

        return savedItem;
    }

    // 2. Get cart items
    @Override
    public List<CartItem> getCart(User user) {
        return cartRepository.findByUserId(user.getId());
    }

    // 3. Remove item
    @Override
    public void removeItem(Long cartItemId, User user) {

        CartItem item = cartRepository.findById(cartItemId)
                .orElseThrow(() ->
                        new RuntimeException("Cart item not found"));

        if (!item.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access");
        }

        cartRepository.delete(item);
    }

    // 4. Clear cart
    @Override
    public void clearCart(User user) {

        List<CartItem> items = cartRepository.findByUserId(user.getId());

        if (!items.isEmpty()) {
            cartRepository.deleteAll(items);
        }
    }

    // 5. Update quantity
    @Override
    public CartItem updateQuantity(
            Long cartItemId,
            int quantity,
            User user) {

        CartItem item = cartRepository.findById(cartItemId)
                .orElseThrow(() ->
                        new RuntimeException("Cart item not found"));

        if (item.getUser() == null ||
                !item.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access");
        }

        if (quantity <= 0) {
            throw new RuntimeException("Quantity must be greater than 0");
        }

        if (quantity > item.getProduct().getStockQuantity()) {
            throw new RuntimeException("Insufficient stock available");
        }

        item.setQuantity(quantity);

        return cartRepository.save(item);
    }
}
