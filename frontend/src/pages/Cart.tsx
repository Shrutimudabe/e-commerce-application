
import { Link } from "react-router-dom";
import { useState } from "react";
import {
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  Package,
  ShieldCheck,
  Truck,
  RefreshCw,
} from "lucide-react";

import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const {
    cartItems,
    cartTotal,
    loading,
    updateItemQuantity,
    removeItem,
    emptyCart,
  } = useCart();

  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState("");

  const formatPrice = (price: number) =>
    Number(price).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const handleQuantityChange = async (
    cartItemId: number,
    quantity: number
  ) => {
    if (quantity < 1) return;

    try {
      setUpdatingId(cartItemId);
      setError("");
      await updateItemQuantity(cartItemId, quantity);
    } catch (err) {
      console.error("Unable to update quantity:", err);
      setError("Unable to update quantity. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemove = async (cartItemId: number) => {
    try {
      setRemovingId(cartItemId);
      setError("");
      await removeItem(cartItemId);
    } catch (err) {
      console.error("Unable to remove item:", err);
      setError("Unable to remove this product. Please try again.");
    } finally {
      setRemovingId(null);
    }
  };

  const handleClearCart = async () => {
    if (!window.confirm("Are you sure you want to clear your cart?")) {
      return;
    }

    try {
      setClearing(true);
      setError("");
      await emptyCart();
    } catch (err) {
      console.error("Unable to clear cart:", err);
      setError("Unable to clear your cart. Please try again.");
    } finally {
      setClearing(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="shopping-cart-page">
        <div className="shopping-cart-container">

          {/* HEADER */}
          <div className="cart-page-header">
            <div>
              <span className="cart-eyebrow">YOUR SHOPPING BAG</span>
              <h1>Shopping Cart</h1>
              <p>
                Review your selections before completing your purchase.
              </p>
            </div>

            {!loading && cartItems.length > 0 && (
              <div className="cart-item-count">
                <ShoppingBag size={19} />
                {cartItems.length} {cartItems.length === 1 ? "Product" : "Products"}
              </div>
            )}
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="cart-state">
              <RefreshCw size={32} className="cart-spinner" />
              <h2>Loading your cart...</h2>
              <p>Getting your shopping bag ready.</p>
            </div>
          ) : cartItems.length === 0 ? (
            /* EMPTY CART */
            <div className="empty-cart">
              <div className="empty-cart-icon">
                <ShoppingCart size={55} />
              </div>

              <span className="cart-eyebrow">NOTHING HERE YET</span>
              <h2>Your cart is waiting for you!</h2>

              <p>
                Looks like you haven't added anything to your cart.
                Explore our collection and find something you'll love.
              </p>

              <Link to="/products" className="continue-shopping-btn">
                <ShoppingBag size={19} />
                Continue Shopping
                <ArrowRight size={18} />
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="cart-error-banner">
                  {error}
                </div>
              )}

              <div className="cart-layout">

                {/* CART ITEMS */}
                <section className="cart-products-section">
                  <div className="cart-section-heading">
                    <h2>Your Items</h2>

                    <button
                      className="clear-cart-btn"
                      onClick={handleClearCart}
                      disabled={clearing}
                    >
                      <Trash2 size={16} />
                      {clearing ? "Clearing..." : "Clear Cart"}
                    </button>
                  </div>

                  <div className="cart-products-list">
                    {cartItems.map((item) => {
                      const isUpdating = updatingId === item.cartItemId;
                      const isRemoving = removingId === item.cartItemId;

                      return (
                        <article
                          className="cart-product-card"
                          key={item.cartItemId}
                        >
                          {/* PRODUCT IMAGE PLACEHOLDER */}
                          <div className="cart-product-image">
                            <Package size={42} />
                          </div>

                          {/* PRODUCT DETAILS */}
                          <div className="cart-product-info">
                            <h3>{item.productName}</h3>

                            <p className="cart-unit-price">
                              ₹{formatPrice(Number(item.productPrice))} each
                            </p>

                            <div className="cart-quantity-control">
                              <button
                                aria-label="Decrease quantity"
                                disabled={item.quantity <= 1 || isUpdating || isRemoving}
                                onClick={() =>
                                  handleQuantityChange(
                                    item.cartItemId,
                                    item.quantity - 1
                                  )
                                }
                              >
                                <Minus size={15} />
                              </button>

                              <span>{isUpdating ? "..." : item.quantity}</span>

                              <button
                                aria-label="Increase quantity"
                                disabled={isUpdating || isRemoving}
                                onClick={() =>
                                  handleQuantityChange(
                                    item.cartItemId,
                                    item.quantity + 1
                                  )
                                }
                              >
                                <Plus size={15} />
                              </button>
                            </div>
                          </div>

                          {/* PRICE AND REMOVE */}
                          <div className="cart-product-actions">
                            <strong>
                              ₹{formatPrice(Number(item.totalPrice))}
                            </strong>

                            <button
                              className="remove-cart-item"
                              onClick={() => handleRemove(item.cartItemId)}
                              disabled={isRemoving || isUpdating}
                            >
                              <Trash2 size={16} />
                              {isRemoving ? "Removing..." : "Remove"}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  <Link to="/products" className="back-to-shopping">
                    <ArrowLeft size={17} />
                    Continue Shopping
                  </Link>
                </section>

                {/* ORDER SUMMARY */}
                <aside className="cart-summary-card">
                  <div className="cart-summary-heading">
                    <ShoppingBag size={22} />
                    <h2>Order Summary</h2>
                  </div>

                  <div className="cart-summary-row">
                    <span>Products</span>
                    <strong>{cartItems.length}</strong>
                  </div>

                  <div className="cart-summary-row">
                    <span>Total Quantity</span>
                    <strong>
                      {cartItems.reduce(
                        (total, item) => total + item.quantity,
                        0
                      )}
                    </strong>
                  </div>

                  <div className="cart-summary-row">
                    <span>Subtotal</span>
                    <strong>₹{formatPrice(cartTotal)}</strong>
                  </div>

                  <div className="cart-summary-row">
                    <span>Delivery</span>
                    <strong className="delivery-label">
                      Calculated by store
                    </strong>
                  </div>

                  <div className="cart-summary-divider" />

                  <div className="cart-total-row">
                    <span>Estimated Total</span>
                    <strong>₹{formatPrice(cartTotal)}</strong>
                  </div>

                  <p className="cart-delivery-note">
                    Delivery charges, if applicable, will be confirmed
                    during checkout.
                  </p>

                  <Link to="/checkout" className="cart-checkout-btn">
                    Proceed to Checkout
                    <ArrowRight size={19} />
                  </Link>

                  <div className="cart-trust-info">
                    <div>
                      <ShieldCheck size={18} />
                      <span>Secure checkout</span>
                    </div>

                    <div>
                      <Truck size={18} />
                      <span>Delivery available</span>
                    </div>
                  </div>
                </aside>

              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}
