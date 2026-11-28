
import api from "./axios";

import type {
  OrderRequest,
  RazorpayOrder,
  RazorpayVerificationRequest,
  OrderResponse,
  OrderHistory,
} from "../types/order";

export const checkoutOrder = async (
  request: OrderRequest
): Promise<RazorpayOrder> => {
  const response = await api.post<string | RazorpayOrder>(
    "/orders/checkout",
    request
  );

  const data = response.data;

  // Your controller currently returns razorpayOrder.toString()
  const razorpayOrder =
    typeof data === "string" ? JSON.parse(data) : data;

  if (!razorpayOrder?.id || !razorpayOrder?.amount) {
    throw new Error("Invalid Razorpay order response from server");
  }

  return razorpayOrder;
};

export const verifyPayment = async (
  request: RazorpayVerificationRequest
): Promise<OrderResponse> => {
  const response = await api.post<OrderResponse>(
    "/payment/verify",
    request
  );

  return response.data;
};

export const getMyOrders = async (): Promise<OrderHistory[]> => {
  const response = await api.get<OrderHistory[]>("/orders/my");
  return response.data;
};

export const cancelOrder = async (orderId: number): Promise<string> => {
  const response = await api.put<string>(
    `/orders/cancel/${orderId}`
  );

  return response.data;
};
