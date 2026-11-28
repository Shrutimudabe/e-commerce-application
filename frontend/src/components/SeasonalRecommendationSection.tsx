
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Sun,
  CloudRain,
  Snowflake,
  CalendarDays,
  ShoppingBag,
  ArrowRight,
  RefreshCw,
  Package,
  ShoppingCart,
  CheckCircle
} from "lucide-react";

import { seasonalRecommendationService } from "../services/seasonalRecommendationService";
import { useCart } from "../context/CartContext";

import type {
  Season,
  SeasonalProduct
} from "../services/seasonalRecommendationService";

// Season configuration
const seasonInfo: Record<
  Season,
  { label: string; icon: typeof Sun }
> = {
  SUMMER: { label: "Summer", icon: Sun },
  MONSOON: { label: "Monsoon", icon: CloudRain },
  WINTER: { label: "Winter", icon: Snowflake },
  YEAR_ROUND: { label: "Year Round", icon: CalendarDays }
};

// Image URL configuration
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

  if (value.startsWith("/")) {
    return `${API_ORIGIN}${value}`;
  }

  return `${API_ORIGIN}/uploads/${value}`;
}

export default function SeasonalRecommendationSection() {
  const { addItem } = useCart();

  const [preparation, setPreparation] =
    useState<SeasonalProduct[]>([]);

  const [consumption, setConsumption] =
    useState<SeasonalProduct[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [addingProductId, setAddingProductId] =
    useState<number | null>(null);

  const [successProductId, setSuccessProductId] =
    useState<number | null>(null);

  const [cartError, setCartError] = useState("");

  const [failedImages, setFailedImages] =
    useState<number[]>([]);

  // Determine current season
  const getCurrentSeason = (): Season => {
    const month = new Date().getMonth() + 1;

    if (month >= 3 && month <= 5) return "SUMMER";
    if (month >= 6 && month <= 9) return "MONSOON";

    return "WINTER";
  };

  const currentSeason = getCurrentSeason();

  // Load recommendations
  const loadRecommendations = async () => {
    setLoading(true);
    setError("");

    try {
      const [preparationData, consumptionData] = await Promise.all([
        seasonalRecommendationService.getPreparation(currentSeason),
        seasonalRecommendationService.getConsumption(currentSeason)
      ]);

      setPreparation(
        Array.isArray(preparationData) ? preparationData : []
      );

      setConsumption(
        Array.isArray(consumptionData) ? consumptionData : []
      );

    } catch (err) {
      console.error("Seasonal recommendation error:", err);

      setError(
        "Unable to load seasonal recommendations. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRecommendations();
  }, []);

  // Add recommended product to cart
  const handleAddToCart = async (product: SeasonalProduct) => {
    if (product.stockQuantity <= 0) return;

    setAddingProductId(product.id);
    setSuccessProductId(null);
    setCartError("");

    try {
      await addItem(product.id, 1);

      setSuccessProductId(product.id);

      // Remove success message after a short delay
      window.setTimeout(() => {
        setSuccessProductId(current =>
          current === product.id ? null : current
        );
      }, 3000);

    } catch (err) {
      console.error("Unable to add product to cart:", err);

      setCartError(
        `Unable to add ${product.name} to your cart. Please try again.`
      );
    } finally {
      setAddingProductId(null);
    }
  };

  // Product card
  const renderCards = (
    products: SeasonalProduct[]
  ) => (
    <div className="seasonal-customer-grid">

      {products.map(product => {
        const imageUrl = getImageUrl(product.image);

        const inStock = product.stockQuantity > 0;

        const isAdding = addingProductId === product.id;

        const isAdded = successProductId === product.id;

        const imageFailed = failedImages.includes(product.id);

        return (
          <article
            className="seasonal-customer-card"
            key={product.id}
          >

            {/* Product Image */}
            <Link
              to={`/products/${product.id}`}
              className="seasonal-product-image"
            >
              {imageUrl && !imageFailed ? (
                <img
                  src={imageUrl}
                  alt={product.name}
                  onError={() => {
                    setFailedImages(previous =>
                      previous.includes(product.id)
                        ? previous
                        : [...previous, product.id]
                    );
                  }}
                />
              ) : (
                <Package size={45} />
              )}
            </Link>

            {/* Product Information */}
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
                {product.description ||
                  "Discover this seasonal product."}
              </p>

              {/* Price and Stock */}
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

              {/* Cart Success */}
              {isAdded && (
                <div className="seasonal-cart-success">
                  <CheckCircle size={15} />
                  Added to cart successfully!
                </div>
              )}

              {/* Add to Cart */}
              <button
                type="button"
                className="seasonal-add-cart-button"
                onClick={() => handleAddToCart(product)}
                disabled={!inStock || isAdding}
              >
                <ShoppingCart size={17} />

                {isAdding
                  ? "Adding..."
                  : !inStock
                    ? "Out of Stock"
                    : isAdded
                      ? "Added to Cart"
                      : "Add to Cart"}
              </button>

            </div>

            {/* View Product Details */}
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
  );

  // Loading state
  if (loading) {
    return (
      <section className="customer-seasonal-section">
        <p>Loading seasonal recommendations...</p>
      </section>
    );
  }

  return (
    <section className="customer-seasonal-section">

      {/* Heading */}
      <div className="customer-seasonal-heading">

        <div>
          <span className="dashboard-section-label">
            <CalendarDays size={15} />
            SEASONAL PICKS
          </span>

          <h2>
            Recommendations for {seasonInfo[currentSeason].label}
          </h2>

          <p>
            Discover products that are prepared or enjoyed during this season.
          </p>
        </div>

        <button
          type="button"
          className="seasonal-refresh-button"
          onClick={loadRecommendations}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>

      </div>

      {/* Recommendation Error */}
      {error && (
        <div className="notification error-message">
          {error}
        </div>
      )}

      {/* Cart Error */}
      {cartError && (
        <div className="notification error-message">
          {cartError}
        </div>
      )}

      {/* Empty State */}
      {!error &&
        preparation.length === 0 &&
        consumption.length === 0 && (
          <div className="seasonal-empty-state">
            No seasonal recommendations are available right now.
          </div>
        )}

      {/* Preparation Recommendations */}
      {preparation.length > 0 && (
        <div className="seasonal-customer-group">

          <h3>
            <ShoppingBag size={19} />
            Best to Prepare Now
          </h3>

          <p>
            Products traditionally prepared during{" "}
            {seasonInfo[currentSeason].label}.
          </p>

          {renderCards(preparation)}

        </div>
      )}

      {/* Consumption Recommendations */}
      {consumption.length > 0 && (
        <div className="seasonal-customer-group">

          <h3>
            <CalendarDays size={19} />
            Best to Enjoy Now
          </h3>

          <p>
            Products recommended for consumption during{" "}
            {seasonInfo[currentSeason].label}.
          </p>

          {renderCards(consumption)}

        </div>
      )}

    </section>
  );
}
