
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Sparkles,
  CalendarDays,
  ShoppingCart,
  ArrowRight,
  Package,
  RefreshCw,
  Flame,
  CheckCircle,
  UserRound
} from "lucide-react";

import { seasonalRecommendationService } from "../services/seasonalRecommendationService";
import { useCart } from "../context/CartContext";

import type {
  Season,
  SeasonalProduct
} from "../services/seasonalRecommendationService";

type RecommendationGroups = {
  personalized: SeasonalProduct[];
  popular: SeasonalProduct[];
  seasonal: SeasonalProduct[];
};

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

// Keep products unique, respecting the priority:
// Personalized > Popular > Seasonal.
function removeDuplicates(
  personalized: SeasonalProduct[],
  popular: SeasonalProduct[],
  preparation: SeasonalProduct[],
  consumption: SeasonalProduct[]
): RecommendationGroups {
  const seen = new Set<number>();

  const unique = (products: SeasonalProduct[]) => {
    return products.filter(product => {
      if (seen.has(product.id)) return false;

      seen.add(product.id);
      return true;
    });
  };

  const uniquePersonalized = unique(personalized);
  const uniquePopular = unique(popular);

  const uniqueSeasonal = unique([
    ...preparation,
    ...consumption
  ]);

  return {
    personalized: uniquePersonalized,
    popular: uniquePopular,
    seasonal: uniqueSeasonal
  };
}

export default function HybridRecommendationSection() {
  const { addItem } = useCart();

  const [groups, setGroups] = useState<RecommendationGroups>({
    personalized: [],
    popular: [],
    seasonal: []
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [addingId, setAddingId] = useState<number | null>(null);
  const [addedId, setAddedId] = useState<number | null>(null);
  const [cartError, setCartError] = useState("");

  const [failedImages, setFailedImages] = useState<number[]>([]);

  const loadRecommendations = async () => {
    setLoading(true);
    setError("");

    try {
      const season = getCurrentSeason();

      // Load each recommendation source independently.
      // One failed API should not prevent the others from loading.
      const results = await Promise.allSettled([
        seasonalRecommendationService.getPersonalized(),
        seasonalRecommendationService.getPopular(),
        seasonalRecommendationService.getPreparation(season),
        seasonalRecommendationService.getConsumption(season)
      ]);

      const getProducts = (
        result: PromiseSettledResult<SeasonalProduct[]>,
        source: string
      ): SeasonalProduct[] => {
        if (result.status === "fulfilled") {
          return Array.isArray(result.value) ? result.value : [];
        }

        console.error(`${source} recommendations failed:`, result.reason);
        return [];
      };

      const personalized = getProducts(results[0], "Personalized");
      const popular = getProducts(results[1], "Popular");
      const preparation = getProducts(results[2], "Seasonal preparation");
      const consumption = getProducts(results[3], "Seasonal consumption");

      const combined = removeDuplicates(
        personalized,
        popular,
        preparation,
        consumption
      );

      setGroups(combined);

      if (results.every(result => result.status === "rejected")) {
        setError("Unable to load recommendations. Please try again.");
      }
    } catch (err) {
      console.error("Hybrid recommendation error:", err);
      setError("Unable to load recommendations. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRecommendations();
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

  const renderProducts = (
    products: SeasonalProduct[],
    badge: string,
    badgeClass: string
  ) => {
    if (products.length === 0) return null;

    return (
      <div className="hybrid-product-group">
        <div className="hybrid-group-heading">
          <span className={badgeClass}>{badge}</span>
          <span>{products.length} products</span>
        </div>

        <div className="seasonal-customer-grid">
          {products.map(product => {
            const inStock = product.stockQuantity > 0;
            const imageUrl = getImageUrl(product.image);
            const imageFailed = failedImages.includes(product.id);
            const isAdding = addingId === product.id;
            const isAdded = addedId === product.id;

            return (
              <article
                className="seasonal-customer-card"
                key={product.id}
              >
                <Link
                  to={`/products/${product.id}`}
                  className="seasonal-product-image"
                >
                  {imageUrl && !imageFailed ? (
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

                  <span className={badgeClass}>
                    {badge}
                  </span>
                </Link>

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
                      "Discover this recommended product."}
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

                  {isAdded && (
                    <div className="seasonal-cart-success">
                      <CheckCircle size={15} />
                      Added to cart successfully!
                    </div>
                  )}

                  <button
                    type="button"
                    className="seasonal-add-cart-button"
                    disabled={!inStock || isAdding}
                    onClick={() => handleAddToCart(product)}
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
      </div>
    );
  };

  const totalProducts =
    groups.personalized.length +
    groups.popular.length +
    groups.seasonal.length;

  if (loading) {
    return (
      <section className="hybrid-recommendations">
        <p>Finding the best products for you...</p>
      </section>
    );
  }

  return (
    <section className="hybrid-recommendations">

      <div className="hybrid-heading">
        <div>
          <span className="dashboard-section-label">
            <Sparkles size={15} />
            SMART SHOPPING
          </span>

          <h2>Recommended for You</h2>

          <p>
            Discover products selected using your interests,
            customer trends, and seasonal preferences.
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

      {totalProducts === 0 && !error && (
        <div className="seasonal-empty-state">
          Explore products and add items to your cart.
          Your recommendations will improve as you shop!
        </div>
      )}

      {groups.personalized.length > 0 && (
        <div className="hybrid-recommendation-group">
          <h3>
            <UserRound size={19} />
            Picked for You
          </h3>

          <p>
            Based on your product views, cart activity, and purchases.
          </p>

          {renderProducts(
            groups.personalized,
            "For You",
            "personalized-badge"
          )}
        </div>
      )}

      {groups.popular.length > 0 && (
        <div className="hybrid-recommendation-group">
          <h3>
            <Flame size={19} />
            Popular with Customers
          </h3>

          <p>
            Products customers are viewing, adding to cart, and purchasing.
          </p>

          {renderProducts(
            groups.popular,
            "Popular",
            "popular-badge"
          )}
        </div>
      )}

      {groups.seasonal.length > 0 && (
        <div className="hybrid-recommendation-group">
          <h3>
            <CalendarDays size={19} />
            Seasonal Picks
          </h3>

          <p>
            Products to prepare or enjoy during this season.
          </p>

          {renderProducts(
            groups.seasonal,
            "Seasonal",
            "seasonal-badge"
          )}
        </div>
      )}

    </section>
  );
}
