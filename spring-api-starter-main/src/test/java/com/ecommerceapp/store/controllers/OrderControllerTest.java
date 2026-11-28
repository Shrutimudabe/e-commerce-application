
package com.ecommerceapp.store.controllers;

import com.ecommerceapp.store.dtos.OrderHistoryResponse;
import com.ecommerceapp.store.dtos.OrderRequest;
import com.ecommerceapp.store.entities.Order;
import com.ecommerceapp.store.entities.OrderStatus;
import com.ecommerceapp.store.entities.Role;
import com.ecommerceapp.store.entities.User;
import com.ecommerceapp.store.security.CustomUserDetails;
import com.ecommerceapp.store.security.CustomUserDetailsService;
import com.ecommerceapp.store.security.JwtUtil;
import com.ecommerceapp.store.services.OrderService;
import com.ecommerceapp.store.services.PaymentService;
import com.ecommerceapp.store.services.RazorpayService;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.razorpay.RazorpayException;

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
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.Mockito.*;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;


@WebMvcTest(OrderController.class)
@AutoConfigureMockMvc
class OrderControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private OrderService orderService;

    @MockitoBean
    private PaymentService paymentService;

    @MockitoBean
    private RazorpayService razorpayService;

    @MockitoBean
    private JwtUtil jwtUtil;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    private User user;

    @BeforeEach
    void setUp() {

        user = new User();
        user.setId(1L);
        user.setName("Test User");
        user.setEmail("test@example.com");
        user.setPassword("password");
        user.setRole(Role.USER);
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


    // 1. CHECKOUT / CREATE ORDER
    @Test
    void checkout_ShouldCreateOrderAndPayment() throws Exception {

        OrderRequest request = OrderRequest.builder()
                .addressId(1L)
                .paymentMethod("ONLINE")
                .build();

        Order order = Order.builder()
                .id(1L)
                .user(user)
                .totalAmount(new BigDecimal("100000.00"))
                .status(OrderStatus.PENDING)
                .paymentMethod("ONLINE")
                .createdAt(LocalDateTime.now())
                .build();

        com.razorpay.Order razorpayOrder =
                mock(com.razorpay.Order.class);

        when(orderService.createOrder(eq(user), any(OrderRequest.class)))
                .thenReturn(order);

        when(razorpayService.createRazorpayOrder(
                new BigDecimal("100000.00")))
                .thenReturn(razorpayOrder);

        when(razorpayOrder.get("id"))
                .thenReturn("rzp_test_123");

        mockMvc.perform(post("/api/orders/checkout")
                        .with(authenticatedUser())
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());

        verify(orderService)
                .createOrder(eq(user), any(OrderRequest.class));

        verify(razorpayService)
                .createRazorpayOrder(new BigDecimal("100000.00"));

        verify(paymentService)
                .createPayment(order, "rzp_test_123");
    }


    // 2. CANCEL ORDER
    @Test
    void cancelOrder_ShouldReturnSuccessMessage() throws Exception {

        when(orderService.cancelOrder(1L, user))
                .thenReturn("Order cancelled successfully");

        mockMvc.perform(put("/api/orders/cancel/1")
                        .with(authenticatedUser())
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(content().string(
                        "Order cancelled successfully"
                ));

        verify(orderService).cancelOrder(1L, user);
    }


    // 3. GET USER ORDER HISTORY
    @Test
    void getMyOrders_ShouldReturnOrderHistory() throws Exception {

        OrderHistoryResponse response =
                OrderHistoryResponse.builder()
                        .orderId(1L)
                        .totalAmount(new BigDecimal("100000.00"))
                        .status(OrderStatus.PENDING)
                        .paymentMethod("ONLINE")
                        .createdAt(LocalDateTime.of(
                                2026, 11, 23, 10, 30
                        ))
                        .build();

        when(orderService.getUserOrders(user))
                .thenReturn(List.of(response));

        mockMvc.perform(get("/api/orders/my")
                        .with(authenticatedUser()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].orderId").value(1))
                .andExpect(jsonPath("$[0].totalAmount").value(100000.00))
                .andExpect(jsonPath("$[0].status").value("PENDING"))
                .andExpect(jsonPath("$[0].paymentMethod").value("ONLINE"));

        verify(orderService).getUserOrders(user);
    }
}
