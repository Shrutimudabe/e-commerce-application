
import { useCallback, useEffect, useState } from "react";
import { Search, RefreshCw, SlidersHorizontal } from "lucide-react";

import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";
import { getProducts } from "../api/productApi";

import type { Product, ProductPage } from "../types/product";

function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [pageData, setPageData] = useState<ProductPage | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  // Pagination
  const [page, setPage] = useState(0);
  const pageSize = 12;

  // Fetch products from backend
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProducts(page, pageSize);

      setProducts(data.content);
      setPageData(data);
    } catch (err) {
      console.error("Product fetch error:", err);

      setError(
        "Unable to load products. Please check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Extract categories from fetched products
  const categories = [
    "All",
    ...new Set(
      products
        .map((product) => product.categoryName)
        .filter((name): name is string => Boolean(name))
    ),
  ];

  // Reset pagination when filters change
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(0);
  };

  const handleCategoryChange = (value: string) => {
    setCategory(value);
    setPage(0);
  };

  const handleMinPriceChange = (value: string) => {
    setMinPrice(value);
    setPage(0);
  };

  const handleMaxPriceChange = (value: string) => {
    setMaxPrice(value);
    setPage(0);
  };

  // Filter currently fetched products
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.description?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || product.categoryName === category;

    const matchesMin =
      minPrice === "" || Number(product.price) >= Number(minPrice);

    const matchesMax =
      maxPrice === "" || Number(product.price) <= Number(maxPrice);

    return (
      matchesSearch &&
      matchesCategory &&
      matchesMin &&
      matchesMax
    );
  });

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setMinPrice("");
    setMaxPrice("");
    setPage(0);
  };

  return (
    <>
      {/* Shared Navigation */}
      <Navbar />

      <main className="products-page">

        {/* PAGE HEADER */}
        <section className="products-header">
          <div className="products-heading-content">
            <span className="eyebrow">OUR COLLECTION</span>

            <h1>
              Discover Products
              <span className="heading-accent">.</span>
            </h1>

            <p>
              Find everything you need in one place.
              Explore our collection and discover something you'll love.
            </p>
          </div>

          {/* FILTERS */}
          <div className="product-filters">

            <div className="product-search">
              <Search size={20} />

              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
              />
            </div>

            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              aria-label="Filter by category"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item === "All" ? "All Categories" : item}
                </option>
              ))}
            </select>

            <input
              type="number"
              min="0"
              placeholder="Min price"
              value={minPrice}
              onChange={(e) => handleMinPriceChange(e.target.value)}
              aria-label="Minimum price"
            />

            <input
              type="number"
              min="0"
              placeholder="Max price"
              value={maxPrice}
              onChange={(e) => handleMaxPriceChange(e.target.value)}
              aria-label="Maximum price"
            />

          </div>
        </section>

        {/* CATALOG */}
        <section className="catalog-section">

          <div className="catalog-heading">
            <div>
              <div className="catalog-title-row">
                <SlidersHorizontal size={20} />

                <h2>Explore Collection</h2>
              </div>

              <p>
                {loading
                  ? "Loading products..."
                  : `Showing ${filteredProducts.length} of ${
                      pageData?.totalElements ?? 0
                    } products`}
              </p>
            </div>

            <div className="catalog-actions">
              {(search || category !== "All" || minPrice || maxPrice) && (
                <button
                  className="clear-filters-btn"
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>
              )}

              <button
                className="refresh-btn"
                onClick={fetchProducts}
                disabled={loading}
              >
                <RefreshCw
                  size={17}
                  className={loading ? "spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="catalog-message">
              <RefreshCw size={30} className="spin" />
              <p>Finding the best products for you...</p>
            </div>
          ) : error ? (
            /* ERROR */
            <div className="catalog-message error-message">
              <h3>Something went wrong</h3>
              <p>{error}</p>

              <button onClick={fetchProducts}>
                Try Again
              </button>
            </div>
          ) : filteredProducts.length === 0 ? (
            /* EMPTY STATE */
            <div className="catalog-message empty-products">
              <Search size={35} />

              <h3>No products found</h3>

              <p>
                Try changing your search or adjusting the filters.
              </p>

              <button onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          ) : (
            /* PRODUCT GRID */
            <div className="products-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          )}

          {/* PAGINATION */}
          {!loading &&
            !error &&
            pageData &&
            pageData.totalPages > 1 && (
              <div className="pagination">
                <button
                  disabled={pageData.first || loading}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Previous
                </button>

                <span>
                  Page {pageData.number + 1} of {pageData.totalPages}
                </span>

                <button
                  disabled={pageData.last || loading}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </button>
              </div>
            )}

        </section>
      </main>
    </>
  );
}

export default Products;
