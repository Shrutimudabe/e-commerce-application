
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  ShoppingBag,
  CalendarDays,
  CreditCard,
  RefreshCw,
  XCircle,
  Loader2,
} from "lucide-react";

import Navbar from "../components/Navbar";
import { getMyOrders, cancelOrder } from "../api/orderApi";
import type { OrderHistory } from "../types/order";

export default function MyOrders() {
  const [orders, setOrders] = useState<OrderHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyOrders();
      setOrders(data);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
      setError("Unable to load your orders. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleCancelOrder = async (orderId: number) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel order #${orderId}?`
    );

    if (!confirmed) return;

    try {
      setCancellingId(orderId);
      setError("");

      await cancelOrder(orderId);

      setOrders((previous) =>
        previous.map((order) =>
          order.orderId === orderId
            ? { ...order, status: "CANCELLED" }
            : order
        )
      );
    } catch (err) {
      console.error("Failed to cancel order:", err);
      setError(
        "Unable to cancel this order. It may already be cancelled or delivered."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusClass = (status: string) => {
    switch (status.toUpperCase()) {
      case "PLACED":
        return "status-placed";
      case "PENDING":
        return "status-pending";
      case "DELIVERED":
        return "status-delivered";
      case "CANCELLED":
        return "status-cancelled";
      default:
        return "status-default";
    }
  };

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <>
      <Navbar />

      <div className="my-orders-page">
        <div className="orders-header">
          <div>
            <h1>My Orders</h1>
            <p>View and manage your purchases.</p>
          </div>

          <button
            className="refresh-orders-btn"
            onClick={fetchOrders}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="orders-error">
            <XCircle size={19} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="orders-loading">
            <Loader2 className="spin" size={32} />
            <p>Loading your orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-orders">
            <ShoppingBag size={65} />
            <h2>No orders yet</h2>
            <p>
              You haven't placed any orders. Start shopping to see
              your purchases here.
            </p>

            <Link to="/products" className="shop-now-btn">
              <ShoppingBag size={18} />
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="orders-count">
              <Package size={19} />
              {orders.length} {orders.length === 1 ? "Order" : "Orders"} Found
            </div>

            <div className="orders-list">
              {orders.map((order) => {
                const status = order.status.toUpperCase();

                const canCancel =
                  status !== "CANCELLED" &&
                  status !== "DELIVERED";

                return (
                  <div className="order-card" key={order.orderId}>
                    <div className="order-card-header">
                      <div>
                        <span className="order-label">Order ID</span>
                        <h3>#{order.orderId}</h3>
                      </div>

                      <span
                        className={`order-status ${getStatusClass(status)}`}
                      >
                        {status}
                      </span>
                    </div>

                    <div className="order-card-details">
                      <div className="order-detail">
                        <CalendarDays size={18} />
                        <div>
                          <span>Order Date</span>
                          <strong>{formatDate(order.createdAt)}</strong>
                        </div>
                      </div>

                      <div className="order-detail">
                        <CreditCard size={18} />
                        <div>
                          <span>Payment Method</span>
                          <strong>{order.paymentMethod}</strong>
                        </div>
                      </div>

                      <div className="order-detail">
                        <ShoppingBag size={18} />
                        <div>
                          <span>Total Amount</span>
                          <strong>
                            ₹{Number(order.totalAmount).toFixed(2)}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="order-card-footer">
                      <span>
                        {status === "CANCELLED"
                          ? "This order has been cancelled."
                          : status === "DELIVERED"
                            ? "This order has been delivered."
                            : "Thank you for shopping with ShopEase."}
                      </span>

                      {canCancel && (
                        <button
                          className="cancel-order-btn"
                          onClick={() => handleCancelOrder(order.orderId)}
                          disabled={cancellingId === order.orderId}
                        >
                          {cancellingId === order.orderId ? (
                            <>
                              <Loader2 className="spin" size={16} />
                              Cancelling...
                            </>
                          ) : (
                            <>
                              <XCircle size={16} />
                              Cancel Order
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </>
  );
}
