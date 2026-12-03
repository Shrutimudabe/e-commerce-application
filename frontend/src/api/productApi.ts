
import api from "./axios";
import type { Product, ProductPage } from "../types/product";

export interface ProductRequest {
  name: string;
  description: string;
  price: number;
  categoryId: number;
  stockQuantity: number;
}

// Get all products with pagination
export const getProducts = async (
  page = 0,
  size = 12
): Promise<ProductPage> => {
  const response = await api.get<ProductPage>("/products", {
    params: {
      page,
      size,
      sort: "id,desc",
    },
  });

  return response.data;
};

// Get product by ID
export const getProductById = async (
  id: number
): Promise<Product> => {
  const response = await api.get<Product>(`/products/${id}`);

  return response.data;
};

// Create product with image
export const createProduct = async (
  data: ProductRequest,
  image: File | null
): Promise<Product> => {
  const formData = new FormData();

  formData.append("data", JSON.stringify(data));

  if (image) {
    formData.append("image", image);
  }

  const response = await api.post<Product>(
    "/products",
    formData
  );

  return response.data;
};

// Update product information
export const updateProduct = async (
  id: number,
  data: ProductRequest
): Promise<Product> => {
  const response = await api.put<Product>(
    `/products/${id}`,
    data
  );

  return response.data;
};

// Delete product
export const deleteProduct = async (
  id: number
): Promise<void> => {
  await api.delete(`/products/${id}`);
};
