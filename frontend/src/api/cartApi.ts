
import api from "./axios";
import type { CartItem, CartRequest } from "../types/cart";

// Add product to cart
export const addToCart = async (
  request: CartRequest
): Promise<CartItem> => {
  const response = await api.post<CartItem>("/cart/add", request);
  return response.data;
};

// Get logged-in user's cart
export const getCart = async (): Promise<CartItem[]> => {
  const response = await api.get<CartItem[]>("/cart");
  return response.data;
};

// Update cart item quantity
export const updateCartQuantity = async (
  cartItemId: number,
  quantity: number
): Promise<CartItem> => {
  const response = await api.put<CartItem>(
    `/cart/update/${cartItemId}`,
    null,
    {
      params: { quantity },
    }
  );

  return response.data;
};

// Remove one item
export const removeCartItem = async (
  cartItemId: number
): Promise<string> => {
  const response = await api.delete<string>(`/cart/${cartItemId}`);
  return response.data;
};

// Clear entire cart
export const clearCart = async (): Promise<string> => {
  const response = await api.delete<string>("/cart/clear");
  return response.data;
};
