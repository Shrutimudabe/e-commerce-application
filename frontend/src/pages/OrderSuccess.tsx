
import { Link, useLocation, Navigate } from "react-router-dom";
import { CheckCircle, Package, ShoppingBag } from "lucide-react";

import Navbar from "../components/Navbar";
import type { OrderResponse } from "../types/order";

export default function OrderSuccess() {
  const location = useLocation();

  const order = (location.state as { order?: OrderResponse } | null)?.order;

  if (!order) {
    return <Navigate to="/orders" replace />;
  }

  return (
    <>
      <Navbar />

      <div className="order-success-page">
        <div className="order-success-card">

          <CheckCircle
            size={75}
            color="#16a34a"
            strokeWidth={1.7}
          />

          <h1>Order Placed Successfully!</h1>

          <p>
            Thank you for shopping with ShopEase.
            Your payment has been verified.
          </p>

          <div className="success-order-info">
            <div>
              <span>Order ID</span>
              <strong>#{order.orderId}</strong>
            </div>

            <div>
              <span>Payment Method</span>
              <strong>{order.paymentMethod}</strong>
            </div>

            <div>
              <span>Order Status</span>
              <strong>{order.status}</strong>
            </div>

            <div>
              <span>Total Paid</span>
              <strong>
                ₹{Number(order.totalAmount).toFixed(2)}
              </strong>
            </div>
          </div>

          <div className="success-items">
            <h3>Order Items</h3>

            {order.items?.map((item, index) => (
              <div className="success-item" key={index}>
                <div>
                  <strong>{item.productName}</strong>
                  <p>Quantity: {item.quantity}</p>
                </div>

                <span>
                  ₹{Number(item.total).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="success-actions">
            <Link to="/orders" className="view-orders-btn">
              <Package size={18} />
              View My Orders
            </Link>

            <Link to="/products" className="continue-shopping-btn">
              <ShoppingBag size={18} />
              Continue Shopping
            </Link>
          </div>

        </div>
      </div>
    </>
  );
}
