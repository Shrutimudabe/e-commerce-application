
package com.ecommerceapp.store.controllers;

import com.ecommerceapp.store.dtos.ProductRequestDto;
import com.ecommerceapp.store.dtos.ProductResponseDto;
import com.ecommerceapp.store.security.JwtAuthFilter;
import com.ecommerceapp.store.security.JwtUtil;
import com.ecommerceapp.store.security.CustomUserDetailsService;
import com.ecommerceapp.store.services.ProductService;
import com.ecommerceapp.store.services.ProductInteractionService;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.List;

import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ProductController.class)
@AutoConfigureMockMvc
class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private ProductService productService;

    @MockitoBean
    private ProductInteractionService productInteractionService;

    // Mock JWT filter dependencies, not the filter itself.
    @MockitoBean
    private JwtUtil jwtUtil;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;


    // 1. GET PRODUCT BY ID
    @Test
    void getProduct_ShouldReturnProduct() throws Exception {

        ProductResponseDto response = ProductResponseDto.builder()
                .id(1L)
                .name("Laptop")
                .description("Gaming Laptop")
                .price(new BigDecimal("7500.0"))
                .categoryName("Electronics")
                .stockQuantity(10)
                .build();

        when(productService.getProductById(1L))
                .thenReturn(response);

        mockMvc.perform(get("/api/products/1")
                        .with(user("user").roles("USER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Laptop"))
                .andExpect(jsonPath("$.description").value("Gaming Laptop"))
                .andExpect(jsonPath("$.price").value(7500.0))
                .andExpect(jsonPath("$.categoryName").value("Electronics"))
                .andExpect(jsonPath("$.stockQuantity").value(10));

        verify(productService).getProductById(1L);

        verify(productInteractionService)
                .recordProductViewByEmail("user", 1L);
    }


    // 2. GET ALL PRODUCTS WITH PAGINATION
    @Test
    void getAllProducts_ShouldReturnPaginatedProducts() throws Exception {

        ProductResponseDto response = ProductResponseDto.builder()
                .id(1L)
                .name("Laptop")
                .description("Gaming Laptop")
                .price(new BigDecimal("75000.0"))
                .categoryName("Electronics")
                .stockQuantity(10)
                .build();

        when(productService.getProducts(any()))
                .thenReturn(new PageImpl<>(
                        List.of(response),
                        PageRequest.of(0, 10),
                        1
                ));

        mockMvc.perform(get("/api/products")
                        .param("page", "0")
                        .param("size", "10")
                        .with(user("user").roles("USER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value(1))
                .andExpect(jsonPath("$.content[0].name").value("Laptop"))
                .andExpect(jsonPath("$.content[0].price").value(75000.0));

        verify(productService).getProducts(any());
    }


    // 3. CREATE PRODUCT
    @Test
    void createProduct_ShouldReturnCreatedProduct() throws Exception {

        ProductRequestDto request = ProductRequestDto.builder()
                .name("Laptop")
                .description("Gaming Laptop")
                .price(new BigDecimal("75000.0"))
                .categoryId(1L)
                .stockQuantity(10)
                .build();

        ProductResponseDto response = ProductResponseDto.builder()
                .id(1L)
                .name("Laptop")
                .description("Gaming Laptop")
                .price(new BigDecimal("75000.0"))
                .categoryName("Electronics")
                .stockQuantity(10)
                .build();

        when(productService.createProduct(any(ProductRequestDto.class)))
                .thenReturn(response);

        MockMultipartFile data = new MockMultipartFile(
                "data",
                "",
                MediaType.APPLICATION_JSON_VALUE,
                objectMapper.writeValueAsBytes(request)
        );

        MockMultipartFile image = new MockMultipartFile(
                "image",
                "laptop.jpg",
                MediaType.IMAGE_JPEG_VALUE,
                "test-image".getBytes()
        );

        mockMvc.perform(multipart("/api/products")
                        .file(data)
                        .file(image)
                        .with(user("admin").roles("ADMIN"))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Laptop"));

        verify(productService)
                .createProduct(any(ProductRequestDto.class));

        verify(productService)
                .createProduct(any(ProductRequestDto.class));
    }


    // 4. UPDATE PRODUCT
    @Test
    void updateProduct_ShouldReturnUpdatedProduct() throws Exception {

        ProductRequestDto request = ProductRequestDto.builder()
                .name("Updated Laptop")
                .description("Updated Gaming Laptop")
                .price(new BigDecimal("80000.0"))
                .categoryId(1L)
                .stockQuantity(15)
                .build();

        ProductResponseDto response = ProductResponseDto.builder()
                .id(1L)
                .name("Updated Laptop")
                .description("Updated Gaming Laptop")
                .price(new BigDecimal("80000.0"))
                .categoryName("Electronics")
                .stockQuantity(15)
                .build();

        when(productService.updateProduct(
                eq(1L), any(ProductRequestDto.class)))
                .thenReturn(response);

        mockMvc.perform(put("/api/products/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .with(user("admin").roles("ADMIN"))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Updated Laptop"));

        verify(productService)
                .updateProduct(eq(1L), any(ProductRequestDto.class));
        verify(productService)
                .updateProduct(eq(1L), any(ProductRequestDto.class));
    }


    // 5. DELETE PRODUCT
    @Test
    void deleteProduct_ShouldReturnSuccessMessage() throws Exception {

        doNothing().when(productService).deleteProduct(1L);

        mockMvc.perform(delete("/api/products/1")
                        .with(user("admin").roles("ADMIN"))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(content().string("Product deleted successfully"));

        verify(productService).deleteProduct(1L);
        verify(productService).deleteProduct(1L);
    }
}
