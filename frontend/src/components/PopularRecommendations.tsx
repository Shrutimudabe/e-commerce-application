
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  TrendingUp,
  ShoppingCart,
  ArrowRight,
  Package,
  RefreshCw,
  Flame,
  CheckCircle
} from "lucide-react";

import { seasonalRecommendationService } from "../services/seasonalRecommendationService";
import { useCart } from "../context/CartContext";

import type {
  Season,
  SeasonalProduct
} from "../services/seasonalRecommendationService";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  "http://localhost:8080/api";

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

function getImageUrl(image?: string | null): string | null {
  if (!image?.trim()) return null;

  const value = image.trim();

  if (/^(https?:|data:|blob:)/i.test(value)) {
    return value;
  }

  return value.startsWith("/")
    ? `${API_ORIGIN}${value}`
    : `${API_ORIGIN}/uploads/${value}`;
}

function getCurrentSeason(): Season {
  const month = new Date().getMonth() + 1;

  if (month >= 3 && month <= 5) return "SUMMER";
  if (month >= 6 && month <= 9) return "MONSOON";

  return "WINTER";
}

export default function PopularRecommendations() {
  const { addItem } = useCart();

  const [products, setProducts] = useState<SeasonalProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [addingId, setAddingId] = useState<number | null>(null);
  const [addedId, setAddedId] = useState<number | null>(null);
  const [cartError, setCartError] = useState("");
  const [failedImages, setFailedImages] = useState<number[]>([]);

  const loadPopularProducts = async () => {
    setLoading(true);
    setError("");

    try {
      const season = getCurrentSeason();

      const [popularData, preparationData, consumptionData] =
        await Promise.all([
          seasonalRecommendationService.getPopular(),
          seasonalRecommendationService.getPreparation(season),
          seasonalRecommendationService.getConsumption(season)
        ]);

      const popular = Array.isArray(popularData) ? popularData : [];
      const preparation = Array.isArray(preparationData)
        ? preparationData
        : [];
      const consumption = Array.isArray(consumptionData)
        ? consumptionData
        : [];

      // Exclude products already displayed in seasonal sections
      const seasonalIds = new Set(
        [...preparation, ...consumption].map(product => product.id)
      );

      const uniquePopular = popular.filter(
        product => !seasonalIds.has(product.id)
      );

      setProducts(uniquePopular);

    } catch (err) {
      console.error("Popular recommendations error:", err);
      setError("Unable to load popular products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPopularProducts();
  }, []);

  const handleAddToCart = async (product: SeasonalProduct) => {
    if (product.stockQuantity <= 0) return;

    setAddingId(product.id);
    setAddedId(null);
    setCartError("");

    try {
      await addItem(product.id, 1);
      setAddedId(product.id);

      window.setTimeout(() => {
        setAddedId(current =>
          current === product.id ? null : current
        );
      }, 3000);

    } catch (err) {
      console.error("Add to cart failed:", err);
      setCartError(`Unable to add ${product.name} to your cart.`);
    } finally {
      setAddingId(null);
    }
  };

  if (loading) {
    return (
      <section className="popular-recommendations">
        <p>Finding popular products...</p>
      </section>
    );
  }

  return (
    <section className="popular-recommendations">

      {/* Heading */}
      <div className="popular-heading">
        <div>
          <span className="dashboard-section-label">
            <TrendingUp size={15} />
            CUSTOMER FAVORITES
          </span>

          <h2>Popular Products</h2>

          <p>
            Discover products customers are viewing,
            adding to cart, and purchasing.
          </p>
        </div>

        <button
          type="button"
          className="seasonal-refresh-button"
          onClick={loadPopularProducts}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="notification error-message">
          {error}
        </div>
      )}

      {cartError && (
        <div className="notification error-message">
          {cartError}
        </div>
      )}

      {!error && products.length === 0 && (
        <div className="seasonal-empty-state">
          No additional popular products are available right now.
        </div>
      )}

      {/* Popular Product Cards */}
      <div className="seasonal-customer-grid">

        {products.map(product => {
          const inStock = product.stockQuantity > 0;
          const imageUrl = getImageUrl(product.image);

          return (
            <article
              className="seasonal-customer-card"
              key={product.id}
            >

              {/* Image */}
              <Link
                to={`/products/${product.id}`}
                className="seasonal-product-image"
              >
                {imageUrl && !failedImages.includes(product.id) ? (
                  <img
                    src={imageUrl}
                    alt={product.name}
                    onError={() =>
                      setFailedImages(previous =>
                        previous.includes(product.id)
                          ? previous
                          : [...previous, product.id]
                      )
                    }
                  />
                ) : (
                  <Package size={45} />
                )}

                <span className="popular-badge">
                  <Flame size={13} />
                  Popular
                </span>
              </Link>

              {/* Details */}
              <div className="seasonal-customer-info">

                <span className="seasonal-category">
                  {product.categoryName || "ShopEase Product"}
                </span>

                <Link
                  to={`/products/${product.id}`}
                  className="seasonal-product-title"
                >
                  <h3>{product.name}</h3>
                </Link>

                <p>
                  {product.description || "Discover this customer favorite."}
                </p>

                <div className="seasonal-product-details">
                  <strong>
                    ₹{Number(product.price).toFixed(2)}
                  </strong>

                  <span
                    className={
                      inStock
                        ? "seasonal-in-stock"
                        : "seasonal-out-stock"
                    }
                  >
                    {inStock
                      ? `${product.stockQuantity} Available`
                      : "Out of Stock"}
                  </span>
                </div>

                {addedId === product.id && (
                  <div className="seasonal-cart-success">
                    <CheckCircle size={15} />
                    Added to cart successfully!
                  </div>
                )}

                <button
                  type="button"
                  className="seasonal-add-cart-button"
                  disabled={!inStock || addingId === product.id}
                  onClick={() => handleAddToCart(product)}
                >
                  <ShoppingCart size={17} />

                  {addingId === product.id
                    ? "Adding..."
                    : !inStock
                      ? "Out of Stock"
                      : addedId === product.id
                        ? "Added to Cart"
                        : "Add to Cart"}
                </button>

              </div>

              <Link
                to={`/products/${product.id}`}
                className="seasonal-view-link"
              >
                View Product Details
                <ArrowRight size={16} />
              </Link>

            </article>
          );
        })}

      </div>
    </section>
  );
}
