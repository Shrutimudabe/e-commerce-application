
package com.ecommerceapp.store.services.impl;

import com.ecommerceapp.store.entities.CartItem;
import com.ecommerceapp.store.entities.Product;
import com.ecommerceapp.store.entities.User;
import com.ecommerceapp.store.repositories.CartRepository;
import com.ecommerceapp.store.repositories.ProductRepository;
import com.ecommerceapp.store.services.Impl.CartServiceImpl;
import com.ecommerceapp.store.services.ProductInteractionService;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CartServiceImplTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CartRepository cartRepository;

    @Mock
    private ProductInteractionService productInteractionService;

    @InjectMocks
    private CartServiceImpl cartService;


    // 1. Add a new product to cart
    @Test
    void addToCart_WhenProductIsAvailable_ShouldAddCartItem() {

        User user = mock(User.class);
        when(user.getId()).thenReturn(1L);

        Product product = Product.builder()
                .id(10L)
                .name("Laptop")
                .price(new BigDecimal("50000"))
                .stockQuantity(10)
                .build();

        when(productRepository.findById(10L))
                .thenReturn(Optional.of(product));

        when(cartRepository.findByUserAndProduct(user, product))
                .thenReturn(Optional.empty());

        when(cartRepository.save(any(CartItem.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        CartItem result = cartService.addToCart(user, 10L, 2);

        assertNotNull(result);
        assertEquals(2, result.getQuantity());
        assertEquals(user, result.getUser());
        assertEquals(product, result.getProduct());

        verify(cartRepository).save(any(CartItem.class));

        verify(productInteractionService)
                .recordAddToCart(1L, 10L, 2);
    }


    // 2. Add an existing product to cart
    @Test
    void addToCart_WhenProductAlreadyExists_ShouldIncreaseQuantity() {

        User user = mock(User.class);
        when(user.getId()).thenReturn(1L);

        Product product = Product.builder()
                .id(10L)
                .stockQuantity(10)
                .build();

        CartItem existingItem = CartItem.builder()
                .id(100L)
                .user(user)
                .product(product)
                .quantity(2)
                .build();

        when(productRepository.findById(10L))
                .thenReturn(Optional.of(product));

        when(cartRepository.findByUserAndProduct(user, product))
                .thenReturn(Optional.of(existingItem));

        when(cartRepository.save(existingItem))
                .thenReturn(existingItem);

        CartItem result = cartService.addToCart(user, 10L, 3);

        assertEquals(5, result.getQuantity());

        verify(cartRepository).save(existingItem);

        verify(productInteractionService)
                .recordAddToCart(1L, 10L, 3);
    }


    // 3. Add product that does not exist
    @Test
    void addToCart_WhenProductDoesNotExist_ShouldThrowException() {

        User user = mock(User.class);

        when(productRepository.findById(10L))
                .thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> cartService.addToCart(user, 10L, 1)
        );

        assertEquals("Product not found", exception.getMessage());

        verifyNoInteractions(cartRepository);
        verifyNoInteractions(productInteractionService);
    }


    // 4. Add product with invalid quantity
    @Test
    void addToCart_WhenQuantityIsZero_ShouldThrowException() {

        User user = mock(User.class);

        Product product = Product.builder()
                .id(10L)
                .stockQuantity(10)
                .build();

        when(productRepository.findById(10L))
                .thenReturn(Optional.of(product));

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> cartService.addToCart(user, 10L, 0)
        );

        assertEquals("Quantity must be at least 1", exception.getMessage());

        verifyNoInteractions(cartRepository);
        verifyNoInteractions(productInteractionService);
    }


    // 5. Add product when stock is insufficient
    @Test
    void addToCart_WhenStockIsInsufficient_ShouldThrowException() {

        User user = mock(User.class);

        Product product = Product.builder()
                .id(10L)
                .stockQuantity(3)
                .build();

        when(productRepository.findById(10L))
                .thenReturn(Optional.of(product));

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> cartService.addToCart(user, 10L, 5)
        );

        assertEquals("Insufficient stock available", exception.getMessage());

        verifyNoInteractions(cartRepository);
        verifyNoInteractions(productInteractionService);
    }


    // 6. Increase existing cart quantity beyond available stock
    @Test
    void addToCart_WhenUpdatedQuantityExceedsStock_ShouldThrowException() {

        User user = mock(User.class);

        Product product = Product.builder()
                .id(10L)
                .stockQuantity(5)
                .build();

        CartItem existingItem = CartItem.builder()
                .user(user)
                .product(product)
                .quantity(4)
                .build();

        when(productRepository.findById(10L))
                .thenReturn(Optional.of(product));

        when(cartRepository.findByUserAndProduct(user, product))
                .thenReturn(Optional.of(existingItem));

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> cartService.addToCart(user, 10L, 2)
        );

        assertEquals("Insufficient stock available", exception.getMessage());

        assertEquals(4, existingItem.getQuantity());

        verify(cartRepository, never()).save(any());
        verifyNoInteractions(productInteractionService);
    }


    // 7. Get cart items
    @Test
    void getCart_ShouldReturnUsersCartItems() {

        User user = mock(User.class);
        when(user.getId()).thenReturn(1L);

        List<CartItem> items = List.of(
                new CartItem(),
                new CartItem()
        );

        when(cartRepository.findByUserId(1L))
                .thenReturn(items);

        List<CartItem> result = cartService.getCart(user);

        assertEquals(2, result.size());
        assertSame(items, result);

        verify(cartRepository).findByUserId(1L);
    }


    // 8. Remove cart item successfully
    @Test
    void removeItem_WhenUserOwnsItem_ShouldDeleteItem() {

        User user = mock(User.class);
        when(user.getId()).thenReturn(1L);

        CartItem item = mock(CartItem.class);
        when(item.getUser()).thenReturn(user);

        when(cartRepository.findById(100L))
                .thenReturn(Optional.of(item));

        assertDoesNotThrow(
                () -> cartService.removeItem(100L, user)
        );

        verify(cartRepository).delete(item);
    }


    // 9. Remove item belonging to another user
    @Test
    void removeItem_WhenUserDoesNotOwnItem_ShouldThrowException() {

        User currentUser = mock(User.class);
        when(currentUser.getId()).thenReturn(1L);

        User anotherUser = mock(User.class);
        when(anotherUser.getId()).thenReturn(2L);

        CartItem item = mock(CartItem.class);
        when(item.getUser()).thenReturn(anotherUser);

        when(cartRepository.findById(100L))
                .thenReturn(Optional.of(item));

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> cartService.removeItem(100L, currentUser)
        );

        assertEquals("Unauthorized access", exception.getMessage());

        verify(cartRepository, never()).delete(any());
    }


    // 10. Clear cart
    @Test
    void clearCart_WhenCartContainsItems_ShouldDeleteAllItems() {

        User user = mock(User.class);
        when(user.getId()).thenReturn(1L);

        List<CartItem> items = List.of(
                new CartItem(),
                new CartItem()
        );

        when(cartRepository.findByUserId(1L))
                .thenReturn(items);

        cartService.clearCart(user);

        verify(cartRepository).deleteAll(items);
    }


    // 11. Update cart item quantity
    @Test
    void updateQuantity_WhenValid_ShouldUpdateQuantity() {

        User user = mock(User.class);
        when(user.getId()).thenReturn(1L);

        Product product = Product.builder()
                .id(10L)
                .stockQuantity(10)
                .build();

        CartItem item = CartItem.builder()
                .id(100L)
                .user(user)
                .product(product)
                .quantity(2)
                .build();

        when(cartRepository.findById(100L))
                .thenReturn(Optional.of(item));

        when(cartRepository.save(item))
                .thenReturn(item);

        CartItem result =
                cartService.updateQuantity(100L, 5, user);

        assertEquals(5, result.getQuantity());

        verify(cartRepository).save(item);
    }


    // 12. Update quantity beyond available stock
    @Test
    void updateQuantity_WhenStockIsInsufficient_ShouldThrowException() {

        User user = mock(User.class);
        when(user.getId()).thenReturn(1L);

        Product product = Product.builder()
                .id(10L)
                .stockQuantity(3)
                .build();

        CartItem item = CartItem.builder()
                .id(100L)
                .user(user)
                .product(product)
                .quantity(2)
                .build();

        when(cartRepository.findById(100L))
                .thenReturn(Optional.of(item));

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> cartService.updateQuantity(100L, 5, user)
        );

        assertEquals("Insufficient stock available", exception.getMessage());

        verify(cartRepository, never()).save(any());
    }
}
