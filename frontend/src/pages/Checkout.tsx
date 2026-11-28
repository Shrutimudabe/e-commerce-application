
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin,
  Plus,
  CreditCard,
  ShoppingBag,
  Loader2,
} from "lucide-react";

import Navbar from "../components/Navbar";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

import { getAddresses, addAddress } from "../api/addressApi";
import {
  checkoutOrder,
  verifyPayment,
} from "../api/orderApi";

import type { Address, AddressRequest } from "../types/address";
import type { OrderResponse } from "../types/order";

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => {
      open: () => void;
      on: (event: string, callback: (response: unknown) => void) => void;
    };
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
  };
  theme: {
    color: string;
  };
  handler: (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

const emptyAddress: AddressRequest = {
  street: "",
  city: "",
  state: "",
  zip: "",
  isDefault: false,
};

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

export default function Checkout() {
  const navigate = useNavigate();

  const { user } = useAuth();
  const { cartItems, cartTotal, refreshCart } = useCart();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
    null
  );

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] =
    useState<AddressRequest>(emptyAddress);

  const [loading, setLoading] = useState(true);
  const [addingAddress, setAddingAddress] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;

    const fetchAddresses = async () => {
      try {
        setLoading(true);

        const data = await getAddresses(user.id);

        setAddresses(data);

        const defaultAddress = data.find(
          (address) => address.isDefault
        );

        if (defaultAddress) {
          setSelectedAddressId(defaultAddress.id);
        } else if (data.length > 0) {
          setSelectedAddressId(data[0].id);
        }
      } catch (err) {
        console.error(err);
        setError("Unable to load your saved addresses.");
      } finally {
        setLoading(false);
      }
    };

    fetchAddresses();
  }, [user?.id]);

  const handleAddressChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;

    setAddressForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAddAddress = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!user?.id) {
      setError("Please log in to add an address.");
      return;
    }

    try {
      setAddingAddress(true);
      setError("");

      const savedAddress = await addAddress(
        user.id,
        addressForm
      );

      const updatedAddresses = [
        ...addresses,
        savedAddress,
      ];

      setAddresses(updatedAddresses);
      setSelectedAddressId(savedAddress.id);

      setAddressForm(emptyAddress);
      setShowAddressForm(false);
    } catch (err) {
      console.error(err);
      setError("Unable to save address. Please try again.");
    } finally {
      setAddingAddress(false);
    }
  };

  const handlePayment = async () => {
    if (!selectedAddressId) {
      setError("Please select a delivery address.");
      return;
    }

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    try {
      setProcessingPayment(true);
      setError("");

      // Step 1: Load Razorpay
      const scriptLoaded = await loadRazorpay();

      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay checkout.");
      }

      // Step 2: Create order in backend
      const razorpayOrder = await checkoutOrder({
        addressId: selectedAddressId,
        paymentMethod: "ONLINE",
      });

      // Step 3: Configure Razorpay
      const options: RazorpayOptions = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: "ShopEase",
        description: "E-commerce purchase",
        order_id: razorpayOrder.id,

        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },

        theme: {
          color: "#15803d",
        },

        // Step 4: Verify payment on backend
        handler: async (paymentResponse) => {
          try {
            const confirmedOrder: OrderResponse =
              await verifyPayment({
                razorpay_order_id:
                  paymentResponse.razorpay_order_id,

                razorpay_payment_id:
                  paymentResponse.razorpay_payment_id,

                razorpay_signature:
                  paymentResponse.razorpay_signature,
              });

            // Backend clears the cart after successful verification.
            await refreshCart();

            navigate("/order-success", {
              state: { order: confirmedOrder },
            });
          } catch (verificationError) {
            console.error(verificationError);
            setError(
              "Payment verification failed. Please contact support before retrying payment."
            );
          } finally {
            setProcessingPayment(false);
          }
        },

        modal: {
          ondismiss: () => {
            setProcessingPayment(false);
          },
        },
      };

      if (!options.key) {
        throw new Error("Razorpay Key ID is missing.");
      }

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      console.error("Checkout error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to start checkout."
      );

      setProcessingPayment(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="checkout-loading">
          <Loader2 className="spin" />
          Loading checkout...
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="checkout-page">
        <h1>Checkout</h1>
        <p className="checkout-subtitle">
          Complete your purchase securely.
        </p>

        {error && (
          <div className="checkout-error">
            {error}
          </div>
        )}

        <div className="checkout-layout">

          {/* LEFT SECTION */}
          <div className="checkout-main">

            {/* ADDRESS SECTION */}
            <section className="checkout-section">
              <div className="checkout-section-title">
                <MapPin />
                <h2>Delivery Address</h2>
              </div>

              {addresses.length === 0 && !showAddressForm && (
                <p>No saved addresses. Add a delivery address.</p>
              )}

              <div className="address-list">
                {addresses.map((address) => (
                  <label
                    key={address.id}
                    className={`address-card ${
                      selectedAddressId === address.id
                        ? "selected"
                        : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddressId === address.id}
                      onChange={() =>
                        setSelectedAddressId(address.id)
                      }
                    />

                    <div>
                      <strong>
                        {address.isDefault ? "Default Address" : "Delivery Address"}
                      </strong>

                      <p>{address.street}</p>
                      <p>
                        {address.city}, {address.state} - {address.zip}
                      </p>
                    </div>
                  </label>
                ))}
              </div>

              <button
                className="add-address-toggle"
                onClick={() => setShowAddressForm(!showAddressForm)}
              >
                <Plus size={18} />
                Add New Address
              </button>

              {showAddressForm && (
                <form
                  className="address-form"
                  onSubmit={handleAddAddress}
                >
                  <input
                    name="street"
                    placeholder="Street / House / Area"
                    value={addressForm.street}
                    onChange={handleAddressChange}
                    required
                  />

                  <input
                    name="city"
                    placeholder="City"
                    value={addressForm.city}
                    onChange={handleAddressChange}
                    required
                  />

                  <input
                    name="state"
                    placeholder="State"
                    value={addressForm.state}
                    onChange={handleAddressChange}
                    required
                  />

                  <input
                    name="zip"
                    placeholder="ZIP / Postal Code"
                    value={addressForm.zip}
                    onChange={handleAddressChange}
                    minLength={5}
                    maxLength={10}
                    required
                  />

                  <button
                    type="submit"
                    disabled={addingAddress}
                  >
                    {addingAddress ? "Saving..." : "Save Address"}
                  </button>
                </form>
              )}
            </section>

            {/* PAYMENT SECTION */}
            <section className="checkout-section">
              <div className="checkout-section-title">
                <CreditCard />
                <h2>Payment Method</h2>
              </div>

              <div className="payment-method-card selected">
                <CreditCard />
                <div>
                  <strong>Online Payment</strong>
                  <p>Pay securely using Razorpay.</p>
                </div>
                <span className="payment-selected">Selected</span>
              </div>

              <p className="payment-note">
                You will be redirected to the secure Razorpay
                checkout window to complete your payment.
              </p>
            </section>
          </div>

          {/* RIGHT SECTION */}
          <aside className="checkout-summary">
            <div className="checkout-section-title">
              <ShoppingBag />
              <h2>Order Summary</h2>
            </div>

            {cartItems.map((item) => (
              <div
                className="summary-product"
                key={item.cartItemId}
              >
                <div>
                  <strong>{item.productName}</strong>
                  <p>Quantity: {item.quantity}</p>
                </div>

                <span>
                  ₹{Number(item.totalPrice).toFixed(2)}
                </span>
              </div>
            ))}

            <div className="summary-total">
              <span>Subtotal</span>
              <strong>₹{cartTotal.toFixed(2)}</strong>
            </div>

            <div className="summary-total">
              <span>Delivery</span>
              <strong>Calculated by store</strong>
            </div>

            <div className="summary-grand-total">
              <span>Total</span>
              <strong>₹{cartTotal.toFixed(2)}</strong>
            </div>

            <button
              className="place-order-btn"
              onClick={handlePayment}
              disabled={
                processingPayment ||
                cartItems.length === 0 ||
                !selectedAddressId
              }
            >
              {processingPayment ? (
                <>
                  <Loader2 className="spin" size={19} />
                  Processing...
                </>
              ) : (
                "Proceed to Payment"
              )}
            </button>

            <p className="secure-checkout">
              <CreditCard size={15} />
              Secure payment powered by Razorpay
            </p>
          </aside>
        </div>
      </div>
    </>
  );
}
