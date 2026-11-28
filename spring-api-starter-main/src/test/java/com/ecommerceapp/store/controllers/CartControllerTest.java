
package com.ecommerceapp.store.controllers;

import com.ecommerceapp.store.dtos.CartRequest;
import com.ecommerceapp.store.entities.CartItem;
import com.ecommerceapp.store.entities.Product;
import com.ecommerceapp.store.entities.Role;
import com.ecommerceapp.store.entities.User;
import com.ecommerceapp.store.security.CustomUserDetails;
import com.ecommerceapp.store.security.CustomUserDetailsService;
import com.ecommerceapp.store.security.JwtUtil;
import com.ecommerceapp.store.services.CartService;

import com.fasterxml.jackson.databind.ObjectMapper;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.math.BigDecimal;
import java.util.List;

import static org.mockito.Mockito.*;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;


@WebMvcTest(CartController.class)
@AutoConfigureMockMvc
class CartControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private CartService cartService;

    @MockitoBean
    private JwtUtil jwtUtil;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    private User user;
    private Product product;
    private CartItem cartItem;


    @BeforeEach
    void setUp() {

        user = new User();
        user.setId(1L);
        user.setName("Test User");
        user.setEmail("test@example.com");
        user.setPassword("password");
        user.setRole(Role.USER);

        product = mock(Product.class);

        when(product.getId()).thenReturn(101L);
        when(product.getName()).thenReturn("Laptop");
        when(product.getPrice()).thenReturn(new BigDecimal("50000.00"));

        cartItem = CartItem.builder()
                .id(1L)
                .user(user)
                .product(product)
                .quantity(2)
                .build();
    }


    // Custom authentication with CustomUserDetails
    private RequestPostProcessor authenticatedUser() {

        CustomUserDetails customUserDetails =
                new CustomUserDetails(user);

        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(
                        customUserDetails,
                        null,
                        customUserDetails.getAuthorities()
                );

        return authentication(auth);
    }


    // 1. ADD PRODUCT TO CART
    @Test
    void addToCart_ShouldReturnCartItem() throws Exception {

        CartRequest request = CartRequest.builder()
                .productId(101L)
                .quantity(2)
                .build();

        when(cartService.addToCart(user, 101L, 2))
                .thenReturn(cartItem);

        mockMvc.perform(post("/api/cart/add")
                        .with(authenticatedUser())
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cartItemId").value(1))
                .andExpect(jsonPath("$.productId").value(101))
                .andExpect(jsonPath("$.productName").value("Laptop"))
                .andExpect(jsonPath("$.productPrice").value(50000.00))
                .andExpect(jsonPath("$.quantity").value(2))
                .andExpect(jsonPath("$.totalPrice").value(100000.00));

        verify(cartService).addToCart(user, 101L, 2);
    }


    // 2. GET CART ITEMS
    @Test
    void getCart_ShouldReturnCartItems() throws Exception {

        when(cartService.getCart(user))
                .thenReturn(List.of(cartItem));

        mockMvc.perform(get("/api/cart")
                        .with(authenticatedUser()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].cartItemId").value(1))
                .andExpect(jsonPath("$[0].productId").value(101))
                .andExpect(jsonPath("$[0].productName").value("Laptop"))
                .andExpect(jsonPath("$[0].quantity").value(2))
                .andExpect(jsonPath("$[0].totalPrice").value(100000.00));

        verify(cartService).getCart(user);
    }


    // 3. REMOVE SINGLE CART ITEM
    @Test
    void removeItem_ShouldReturnSuccessMessage() throws Exception {

        doNothing().when(cartService).removeItem(1L, user);

        mockMvc.perform(delete("/api/cart/1")
                        .with(authenticatedUser())
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(content().string("Item removed from cart"));

        verify(cartService).removeItem(1L, user);
    }


    // 4. CLEAR CART
    @Test
    void clearCart_ShouldReturnSuccessMessage() throws Exception {

        doNothing().when(cartService).clearCart(user);

        mockMvc.perform(delete("/api/cart/clear")
                        .with(authenticatedUser())
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(content().string("Cart cleared successfully"));

        verify(cartService).clearCart(user);
    }


    // 5. UPDATE CART ITEM QUANTITY
    @Test
    void updateQuantity_ShouldReturnUpdatedCartItem() throws Exception {

        CartItem updatedItem = CartItem.builder()
                .id(1L)
                .user(user)
                .product(product)
                .quantity(3)
                .build();

        when(cartService.updateQuantity(1L, 3, user))
                .thenReturn(updatedItem);

        mockMvc.perform(put("/api/cart/update/1")
                        .param("quantity", "3")
                        .with(authenticatedUser())
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cartItemId").value(1))
                .andExpect(jsonPath("$.productId").value(101))
                .andExpect(jsonPath("$.productName").value("Laptop"))
                .andExpect(jsonPath("$.quantity").value(3))
                .andExpect(jsonPath("$.totalPrice").value(150000.00));

        verify(cartService).updateQuantity(1L, 3, user);
    }
}
