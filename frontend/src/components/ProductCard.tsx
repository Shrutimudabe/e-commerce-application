
import { Link } from "react-router-dom";
import { ShoppingCart, ImageOff } from "lucide-react";
import { useState } from "react";
import type { Product } from "../types/product";

// VITE_API_URL is currently http://localhost:8080/api
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8080/api";

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

function getProductImageUrl(image: string | null): string | null {
  if (!image) return null;

  const value = image.trim();

  if (!value) return null;

  // Already a complete URL or a browser-generated URL
  if (/^(https?:|data:|blob:)/i.test(value)) {
    return value;
  }

  // Backend returns a path such as /uploads/product.jpg
  if (value.startsWith("/")) {
    return `${API_ORIGIN}${value}`;
  }

  // Backend returns only a filename
  return `${API_ORIGIN}/uploads/${value}`;
}

interface Props {
  product: Product;
}

function ProductCard({ product }: Props) {
  const [imageFailed, setImageFailed] = useState(false);

  const imageUrl = getProductImageUrl(product.image);

  return (
    <article className="product-card">
      <Link
        to={`/products/${product.id}`}
        className="product-image-container"
      >
        {imageUrl && !imageFailed ? (
          <img
            src={imageUrl}
            alt={product.name}
            className="product-image"
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="product-image-placeholder">
            <ImageOff size={38} />
            <span>Image unavailable</span>
          </div>
        )}

        <span className="product-image-overlay">View product</span>
      </Link>

      <div className="product-info">
        <span className="product-category">
          {product.categoryName || "General"}
        </span>

        <Link
          to={`/products/${product.id}`}
          className="product-name"
        >
          {product.name}
        </Link>

        <p className="product-description">
          {product.description}
        </p>

        <div className="product-bottom">
          <strong className="product-price">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </strong>

          <Link
            to={`/products/${product.id}`}
            className="view-product-btn"
            aria-label={`View ${product.name}`}
          >
            <ShoppingCart size={17} />
            View
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
