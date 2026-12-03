import { useEffect, useState } from "react";
import {
  createCategory,
  deleteCategory,
  getCategories,
  type Category,
} from "../api/categoryApi";

function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Admin authorization check
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const isAdmin = user?.role === "ADMIN";

  // Fetch categories
  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      console.error(err);
      setError("Could not load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchCategories();
    }
  }, [isAdmin]);

  // Create category
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const trimmedName = categoryName.trim();

    if (!trimmedName) {
      setError("Please enter a category name.");
      return;
    }

    try {
      setLoading(true);

      await createCategory({ name: trimmedName });

      setCategoryName("");
      setSuccess("Category created successfully.");

      await fetchCategories();
    } catch (err) {
      console.error(err);
      setError("Could not create category. Check whether the category already exists.");
    } finally {
      setLoading(false);
    }
  };

  // Delete category
  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteCategory(id);

      setSuccess("Category deleted successfully.");
      await fetchCategories();
    } catch (err) {
      console.error(err);
      setError(
        "Could not delete category. It may be associated with existing products."
      );
    }
  };

  // Admin access check
  if (!isAdmin) {
    return (
      <div className="admin-message">
        <h2>Access denied</h2>
        <p>Only administrators can manage categories.</p>
      </div>
    );
  }

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>Category Management</h1>
          <p>Manage your store product categories.</p>
        </div>

        <button
          onClick={fetchCategories}
          className="refresh-btn"
          disabled={loading}
        >
          Refresh Categories
        </button>
      </header>

      {/* Add Category Form */}
      <section className="admin-form-card">
        <h2>Add New Category</h2>

        <form onSubmit={handleSubmit} className="admin-product-form">
          <label>
            Category Name

            <input
              type="text"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              placeholder="Enter category name"
              maxLength={100}
              required
            />
          </label>

          {error && <p className="admin-error">{error}</p>}
          {success && <p className="admin-success">{success}</p>}

          <div className="admin-actions">
            <button type="submit" disabled={loading}>
              {loading ? "Please wait..." : "Create Category"}
            </button>
          </div>
        </form>
      </section>

      {/* Category List */}
      <section className="admin-products-section">
        <div className="admin-header">
          <div>
            <h2>Existing Categories ({categories.length})</h2>
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories..."
          />
        </div>

        {loading && <p>Loading categories...</p>}

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Category ID</th>
                <th>Category Name</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredCategories.map((category) => (
                <tr key={category.id}>
                  <td>#{category.id}</td>

                  <td>{category.name}</td>

                  <td>
                    <div className="admin-row-actions">
                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(category.id)}
                        disabled={loading}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!loading && filteredCategories.length === 0 && (
                <tr>
                  <td colSpan={3}>
                    {search
                      ? "No matching categories found."
                      : "No categories found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default AdminCategories;