
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ShoppingCart,
  ArrowLeft,
  Package,
  ShieldCheck,
  Truck,
  RefreshCw,
} from "lucide-react";

import Navbar from "../components/Navbar";
import { getProductById } from "../api/productApi";
import { useCart } from "../context/CartContext";
import type { Product } from "../types/product";

// Backend API configuration
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8080/api";

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

// Generate the correct product image URL
function getProductImageUrl(image: string | null): string | null {
  if (!image?.trim()) return null;

  const value = image.trim();

  // Already an absolute URL
  if (/^(https?:|data:|blob:)/i.test(value)) {
    return value;
  }

  // Backend returns /uploads/filename.jpg
  if (value.startsWith("/")) {
    return `${API_ORIGIN}${value}`;
  }

  // Backend returns only filename.jpg
  return `${API_ORIGIN}/uploads/${value}`;
}

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  const [imageFailed, setImageFailed] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setProduct(null);
        setImageFailed(false);
        setSuccessMessage("");

        if (!id || !Number.isFinite(Number(id))) {
          throw new Error("Invalid product ID");
        }

        const response = await getProductById(Number(id));

        if (isMounted) {
          setProduct(response);
        }
      } catch (err) {
        console.error("Error fetching product:", err);

        if (isMounted) {
          setError("Unable to load product details. Please try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;

    try {
      setAddingToCart(true);
      setError("");
      setSuccessMessage("");

      await addItem(product.id, 1);

      setSuccessMessage("Product added to cart successfully!");
    } catch (err) {
      console.error("Error adding product to cart:", err);
      setError("Unable to add product to cart. Please try again.");
    } finally {
      setAddingToCart(false);
    }
  };

  const formatPrice = (price: number) =>
    Number(price).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="details-state">
          <RefreshCw className="spin" size={30} />
          <p>Loading product details...</p>
        </div>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Navbar />
        <div className="details-state">
          <Package size={45} />
          <h2>{error || "Product not found"}</h2>
          <Link to="/products" className="details-back-button">
            <ArrowLeft size={17} />
            Back to Products
          </Link>
        </div>
      </>
    );
  }

  const inStock = product.stockQuantity > 0;
  const imageUrl = getProductImageUrl(product.image);

  return (
    <>
      <Navbar />

      <main className="product-details-page">
        <Link to="/products" className="details-back-link">
          <ArrowLeft size={18} />
          Back to Products
        </Link>

        <div className="product-details-card">

          {/* PRODUCT IMAGE */}
          <div className="details-media">
            <div className="details-image-wrapper">
              {imageUrl && !imageFailed ? (
                <img
                  src={imageUrl}
                  alt={product.name}
                  className="details-product-image"
                  onError={() => {
                    console.error("Product image failed to load:", imageUrl);
                    setImageFailed(true);
                  }}
                />
              ) : (
                <div className="details-image-placeholder">
                  <Package size={65} />
                  <p>Product image unavailable</p>
                </div>
              )}
            </div>

            <div className="details-image-caption">
              <ShieldCheck size={17} />
              Quality products, trusted shopping
            </div>
          </div>

          {/* PRODUCT INFORMATION */}
          <div className="details-information">

            <span className="details-category">
              {product.categoryName || "Uncategorized"}
            </span>

            <h1>{product.name}</h1>

            <div className="details-price">
              ₹{formatPrice(product.price)}
            </div>

            <div className="details-divider" />

            <h3>Product Description</h3>

            <p className="details-description">
              {product.description || "No description available."}
            </p>

            {/* STOCK */}
            <div
              className={`details-stock ${
                inStock ? "in-stock" : "out-stock"
              }`}
            >
              <span className="stock-indicator" />

              {inStock
                ? `${product.stockQuantity} units available`
                : "Currently out of stock"}
            </div>

            {/* SUCCESS / ERROR */}
            {successMessage && (
              <div className="details-success">
                {successMessage}
              </div>
            )}

            {error && (
              <div className="details-error">
                {error}
              </div>
            )}

            {/* ADD TO CART */}
            <button
              className="details-add-cart"
              onClick={handleAddToCart}
              disabled={!inStock || addingToCart}
            >
              <ShoppingCart size={20} />

              {addingToCart
                ? "Adding to Cart..."
                : !inStock
                  ? "Out of Stock"
                  : "Add to Cart"}
            </button>

            {/* SHOPPING BENEFITS */}
            <div className="details-benefits">
              <div>
                <Truck size={20} />
                <span>Delivery available</span>
              </div>

              <div>
                <ShieldCheck size={20} />
                <span>Secure checkout</span>
              </div>
            </div>

          </div>
        </div>
      </main>
    </>
  );
}
