
import { useEffect, useState } from "react";
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
  type ProductRequest,
} from "../api/productApi";

import type { Product } from "../types/product";

const emptyForm: ProductRequest = {
  name: "",
  description: "",
  price: 0,
  categoryId: 0,
  stockQuantity: 0,
};

function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<ProductRequest>(emptyForm);
  const [image, setImage] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Admin authorization visibility check
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const isAdmin = user?.role === "ADMIN";

  // Fetch products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProducts(0, 100);
      setProducts(data.content);
    } catch (err) {
      console.error(err);
      setError("Could not load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchProducts();
    }
  }, [isAdmin]);

  // Handle form input changes
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === "price" ||
        name === "categoryId" ||
        name === "stockQuantity"
          ? Number(value)
          : value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setForm(emptyForm);
    setImage(null);
    setEditingId(null);

    const fileInput = document.getElementById(
      "product-image"
    ) as HTMLInputElement | null;

    if (fileInput) {
      fileInput.value = "";
    }
  };

  // Create or update product
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.name.trim() ||
      form.price <= 0 ||
      form.categoryId <= 0
    ) {
      setError("Enter a valid name, price, and category ID.");
      return;
    }

    if (
      !Number.isInteger(form.stockQuantity) ||
      form.stockQuantity < 0
    ) {
      setError("Stock quantity must be a non-negative whole number.");
      return;
    }

    try {
      setLoading(true);

      if (editingId !== null) {
        await updateProduct(editingId, form);
        setSuccess("Product updated successfully.");
      } else {
        await createProduct(form, image);
        setSuccess("Product created successfully.");
      }

      resetForm();
      await fetchProducts();
    } catch (err) {
      console.error(err);
      setError("Operation failed. Check your API and permissions.");
    } finally {
      setLoading(false);
    }
  };

  // Edit product

const handleEdit = (product: Product) => {
  setEditingId(product.id);

  setForm({
    name: product.name,
    description: product.description || "",
    price: Number(product.price),
    categoryId: 0,
    stockQuantity: product.stockQuantity ?? 0,
  });

  setImage(null);
  setSuccess("");
  setError("");

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
};


  // Delete product
  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await deleteProduct(id);

      setSuccess("Product deleted successfully.");
      await fetchProducts();
    } catch (err) {
      console.error(err);
      setError("Could not delete product.");
    }
  };

  if (!isAdmin) {
    return (
      <div className="admin-message">
        <h2>Access denied</h2>
        <p>Only administrators can manage products.</p>
      </div>
    );
  }

  return (
    <main className="admin-page">
      {/* Header */}
      <header className="admin-header">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>Product Management</h1>
          <p>Manage your store inventory and catalog.</p>
        </div>

        <button
          onClick={fetchProducts}
          className="refresh-btn"
          disabled={loading}
        >
          Refresh Products
        </button>
      </header>

      {/* Product Form */}
      <section className="admin-form-card">
        <h2>
          {editingId !== null ? "Edit Product" : "Add New Product"}
        </h2>

        <form onSubmit={handleSubmit} className="admin-product-form">
          {/* Product Name */}
          <label>
            Product Name
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter product name"
              required
            />
          </label>

          {/* Description */}
          <label>
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter product description"
              rows={4}
            />
          </label>

          {/* Price, Category and Stock */}
          <div className="admin-form-row">
            <label>
              Price (₹)
              <input
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                value={form.price || ""}
                onChange={handleChange}
                placeholder="Enter price"
                required
              />
            </label>

            <label>
              Category ID
              <input
                name="categoryId"
                type="number"
                min="1"
                value={form.categoryId || ""}
                onChange={handleChange}
                placeholder="Enter category ID"
                required
              />
            </label>

            <label>
              Stock Quantity
              <input
                name="stockQuantity"
                type="number"
                min="0"
                step="1"
                value={form.stockQuantity}
                onChange={handleChange}
                placeholder="Enter available stock"
                required
              />
            </label>
          </div>

          {/* Product Image */}
          {editingId === null && (
            <label>
              Product Image
              <input
                id="product-image"
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setImage(e.target.files?.[0] || null)
                }
              />
            </label>
          )}

          {editingId !== null && (
            <p className="admin-note">
              Image replacement is not supported by your current PUT API.
            </p>
          )}

          {/* Messages */}
          {error && <p className="admin-error">{error}</p>}
          {success && <p className="admin-success">{success}</p>}

          {/* Actions */}
          <div className="admin-actions">
            <button type="submit" disabled={loading}>
              {loading
                ? "Please wait..."
                : editingId !== null
                  ? "Update Product"
                  : "Create Product"}
            </button>

            {editingId !== null && (
              <button
                type="button"
                className="cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Existing Products */}
      <section className="admin-products-section">
        <h2>Existing Products ({products.length})</h2>

        {loading && <p>Loading products...</p>}

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="admin-product-name">

                    <img
                     src={
                        product.image
                               ? `http://localhost:8080${product.image}`
                                : "/placeholder-product.png"
                         }
                         alt={product.name}
                         onError={(e) => {
                        e.currentTarget.src = "/placeholder-product.png";
                         }}
                          />

                      <span>{product.name}</span>
                    </div>
                  </td>

                  <td>{product.categoryName || "General"}</td>

                  <td>
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </td>

                  <td>
                    {product.stockQuantity === 0 ? (
                      <span className="out-of-stock">
                        Out of Stock
                      </span>
                    ) : (
                      <span>
                        {product.stockQuantity} units
                      </span>
                    )}
                  </td>

                  <td>
                    <div className="admin-row-actions">
                      <button
                        onClick={() => handleEdit(product)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(product.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!loading && products.length === 0 && (
                <tr>
                  <td colSpan={5}>No products found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default AdminProducts;
