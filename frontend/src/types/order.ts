
export interface OrderRequest {
  addressId: number;
  paymentMethod: "ONLINE";
}

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt?: string;
  status?: string;
}

export interface RazorpayVerificationRequest {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface OrderItem {
  productName: string;
  price: number;
  quantity: number;
  total: number;
}

export interface OrderResponse {
  orderId: number;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  items: OrderItem[];
}

export interface OrderHistory {
  orderId: number;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
}
