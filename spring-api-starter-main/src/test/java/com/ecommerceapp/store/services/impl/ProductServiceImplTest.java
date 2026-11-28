
package com.ecommerceapp.store.services.impl;

import com.ecommerceapp.store.dtos.ProductRequestDto;
import com.ecommerceapp.store.dtos.ProductResponseDto;
import com.ecommerceapp.store.entities.Category;
import com.ecommerceapp.store.entities.Product;
import com.ecommerceapp.store.repositories.CategoryRepository;
import com.ecommerceapp.store.repositories.ProductRepository;
import com.ecommerceapp.store.services.FileService;

import com.ecommerceapp.store.services.Impl.ProductServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceImplTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private FileService fileService;

    @InjectMocks
    private ProductServiceImpl productService;


    // 1. Create product successfully without an image
    @Test
    void createProduct_WithoutImage_ShouldCreateProduct() {

        Category category = mock(Category.class);
        when(categoryRepository.findById(1L))
                .thenReturn(Optional.of(category));

        ProductRequestDto request = ProductRequestDto.builder()
                .name("Laptop")
                .description("Gaming Laptop")
                .price(new BigDecimal("75000"))
                .categoryId(1L)
                .stockQuantity(10)
                .build();

        when(productRepository.save(any(Product.class)))
                .thenAnswer(invocation -> {
                    Product product = invocation.getArgument(0);
                    product.setId(100L);
                    return product;
                });

        ProductResponseDto response =
                productService.createProduct(request);

        assertNotNull(response);
        assertEquals(100L, response.getId());
        assertEquals("Laptop", response.getName());
        assertEquals("Gaming Laptop", response.getDescription());
        assertEquals(new BigDecimal("75000"), response.getPrice());
        assertEquals(10, response.getStockQuantity());
        assertNull(response.getImage());

        verify(categoryRepository).findById(1L);
        verify(productRepository).save(any(Product.class));
        verifyNoInteractions(fileService);
    }


    // 2. Create product successfully with an image
    @Test
    void createProduct_WithImage_ShouldUploadImageAndCreateProduct() {

        Category category = mock(Category.class);

        MultipartFile image = mock(MultipartFile.class);

        when(categoryRepository.findById(1L))
                .thenReturn(Optional.of(category));

        when(image.isEmpty()).thenReturn(false);

        when(fileService.uploadFile(image))
                .thenReturn("/uploads/laptop.png");

        ProductRequestDto request = ProductRequestDto.builder()
                .name("Laptop")
                .description("Gaming Laptop")
                .price(new BigDecimal("75000"))
                .categoryId(1L)
                .image(image)
                .stockQuantity(10)
                .build();

        when(productRepository.save(any(Product.class)))
                .thenAnswer(invocation -> {
                    Product product = invocation.getArgument(0);
                    product.setId(101L);
                    return product;
                });

        ProductResponseDto response =
                productService.createProduct(request);

        assertNotNull(response);
        assertEquals(101L, response.getId());
        assertEquals("/uploads/laptop.png", response.getImage());

        verify(fileService).uploadFile(image);
        verify(productRepository).save(any(Product.class));
    }


    // 3. Create product when category does not exist
    @Test
    void createProduct_WhenCategoryDoesNotExist_ShouldThrowException() {

        ProductRequestDto request = ProductRequestDto.builder()
                .categoryId(99L)
                .build();

        when(categoryRepository.findById(99L))
                .thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> productService.createProduct(request)
        );

        assertEquals("Category not found", exception.getMessage());

        verify(productRepository, never()).save(any());
        verifyNoInteractions(fileService);
    }


    // 4. Get product successfully
    @Test
    void getProductById_WhenProductExists_ShouldReturnProduct() {

        Category category = mock(Category.class);
        when(category.getName()).thenReturn("Electronics");

        Product product = Product.builder()
                .id(1L)
                .name("Laptop")
                .description("Gaming Laptop")
                .price(new BigDecimal("75000"))
                .stockQuantity(10)
                .imageUrl("/uploads/laptop.png")
                .category(category)
                .build();

        when(productRepository.findById(1L))
                .thenReturn(Optional.of(product));

        ProductResponseDto response =
                productService.getProductById(1L);

        assertNotNull(response);
        assertEquals(1L, response.getId());
        assertEquals("Laptop", response.getName());
        assertEquals("Electronics", response.getCategoryName());
        assertEquals("/uploads/laptop.png", response.getImage());

        verify(productRepository).findById(1L);
    }


    // 5. Get product when it does not exist
    @Test
    void getProductById_WhenProductDoesNotExist_ShouldThrowException() {

        when(productRepository.findById(1L))
                .thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> productService.getProductById(1L)
        );

        assertEquals("Product not found", exception.getMessage());
    }


    // 6. Get paginated products
    @Test
    void getProducts_ShouldReturnPaginatedProducts() {

        Category category = mock(Category.class);
        when(category.getName()).thenReturn("Electronics");

        Product product = Product.builder()
                .id(1L)
                .name("Laptop")
                .price(new BigDecimal("75000"))
                .stockQuantity(10)
                .category(category)
                .build();

        Pageable pageable = PageRequest.of(0, 10);

        Page<Product> productPage = new PageImpl<>(
                List.of(product),
                pageable,
                1
        );

        when(productRepository.findAll(pageable))
                .thenReturn(productPage);

        Page<ProductResponseDto> response =
                productService.getProducts(pageable);

        assertNotNull(response);
        assertEquals(1, response.getTotalElements());
        assertEquals("Laptop", response.getContent().get(0).getName());
        assertEquals("Electronics",
                response.getContent().get(0).getCategoryName());
    }


    // 7. Update product successfully
    @Test
    void updateProduct_WhenProductExists_ShouldUpdateProduct() {

        Category category = mock(Category.class);
        when(category.getName()).thenReturn("Electronics");

        Product existingProduct = Product.builder()
                .id(1L)
                .name("Old Laptop")
                .description("Old Description")
                .price(new BigDecimal("50000"))
                .stockQuantity(5)
                .build();

        when(productRepository.findById(1L))
                .thenReturn(Optional.of(existingProduct));

        when(categoryRepository.findById(1L))
                .thenReturn(Optional.of(category));

        ProductRequestDto request = ProductRequestDto.builder()
                .name("New Laptop")
                .description("Updated Description")
                .price(new BigDecimal("80000"))
                .categoryId(1L)
                .stockQuantity(20)
                .build();

        when(productRepository.save(any(Product.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ProductResponseDto response =
                productService.updateProduct(1L, request);

        assertEquals("New Laptop", response.getName());
        assertEquals("Updated Description", response.getDescription());
        assertEquals(new BigDecimal("80000"), response.getPrice());
        assertEquals(20, response.getStockQuantity());
        assertEquals("Electronics", response.getCategoryName());

        verify(productRepository).save(existingProduct);
    }


    // 8. Update product with negative stock
    @Test
    void updateProduct_WhenStockIsNegative_ShouldThrowException() {

        ProductRequestDto request = ProductRequestDto.builder()
                .stockQuantity(-5)
                .build();

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> productService.updateProduct(1L, request)
        );

        assertEquals(
                "Stock quantity cannot be negative",
                exception.getMessage()
        );

        verifyNoInteractions(productRepository);
        verifyNoInteractions(categoryRepository);
    }


    // 9. Update product when product does not exist
    @Test
    void updateProduct_WhenProductDoesNotExist_ShouldThrowException() {

        ProductRequestDto request = ProductRequestDto.builder()
                .stockQuantity(5)
                .build();

        when(productRepository.findById(1L))
                .thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> productService.updateProduct(1L, request)
        );

        assertEquals("Product not found", exception.getMessage());

        verifyNoInteractions(categoryRepository);
    }


    // 10. Delete product successfully
    @Test
    void deleteProduct_WhenProductExists_ShouldDeleteProduct() {

        when(productRepository.existsById(1L))
                .thenReturn(true);

        assertDoesNotThrow(
                () -> productService.deleteProduct(1L)
        );

        verify(productRepository).existsById(1L);
        verify(productRepository).deleteById(1L);
    }


    // 11. Delete product when it does not exist
    @Test
    void deleteProduct_WhenProductDoesNotExist_ShouldThrowException() {

        when(productRepository.existsById(1L))
                .thenReturn(false);

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> productService.deleteProduct(1L)
        );

        assertEquals("Product not found", exception.getMessage());

        verify(productRepository, never()).deleteById(anyLong());
    }
}
