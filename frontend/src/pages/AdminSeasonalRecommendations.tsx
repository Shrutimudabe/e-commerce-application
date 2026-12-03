
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Sprout,
  X,
  RefreshCw,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
} from "lucide-react";

import { getProducts } from "../api/productApi";
import type { Product } from "../types/product";

import {
  getSeasonalRecommendations,
  createSeasonalRecommendation,
  updateSeasonalRecommendation,
  deleteSeasonalRecommendation,
} from "../api/seasonalRecommendationApi";

import type {
  Season,
  SeasonalRecommendation,
  SeasonalRecommendationRequest,
} from "../api/seasonalRecommendationApi";

const SEASONS: Season[] = [
  "SUMMER",
  "MONSOON",
  "WINTER",
  "YEAR_ROUND",
];

const seasonLabel = (season: Season) =>
  season === "YEAR_ROUND"
    ? "Year Round"
    : season.charAt(0) + season.slice(1).toLowerCase();

const emptyForm: SeasonalRecommendationRequest = {
  productId: 0,
  preparationSeason: "SUMMER",
  consumptionSeason: "SUMMER",
  preparationReason: "",
  consumptionReason: "",
  active: true,
};

export default function AdminSeasonalRecommendations() {
  const [recommendations, setRecommendations] = useState<
    SeasonalRecommendation[]
  >([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] =
    useState<SeasonalRecommendationRequest>(emptyForm);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [recommendationData, productPage] = await Promise.all([
        getSeasonalRecommendations(),
        getProducts(0, 100),
      ]);

      setRecommendations(recommendationData);
      setProducts(productPage.content);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to load seasonal recommendations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredRecommendations = useMemo(() => {
    const query = search.toLowerCase().trim();

    return recommendations.filter((item) => {
      const matchesSearch =
        (item.productName || "").toLowerCase().includes(query) ||
        item.preparationSeason.toLowerCase().includes(query) ||
        item.consumptionSeason.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && item.active) ||
        (statusFilter === "INACTIVE" && !item.active);

      return matchesSearch && matchesStatus;
    });
  }, [recommendations, search, statusFilter]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (item: SeasonalRecommendation) => {
    setEditingId(item.id);

    setForm({
      productId: item.productId,
      preparationSeason: item.preparationSeason,
      consumptionSeason: item.consumptionSeason,
      preparationReason: item.preparationReason || "",
      consumptionReason: item.consumptionReason || "",
      active: item.active,
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.productId) {
      setError("Please select a product.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingId !== null) {
        await updateSeasonalRecommendation(editingId, form);
        setSuccess("Recommendation updated successfully.");
      } else {
        await createSeasonalRecommendation(form);
        setSuccess("Recommendation created successfully.");
      }

      closeForm();
      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to save recommendation."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this recommendation?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteSeasonalRecommendation(id);

      setRecommendations((previous) =>
        previous.filter((item) => item.id !== id)
      );

      setSuccess("Recommendation deleted successfully.");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to delete recommendation."
      );
    }
  };

  const activeCount = recommendations.filter(
    (item) => item.active
  ).length;

  const inactiveCount = recommendations.length - activeCount;

  return (
    <main className="seasonal-page">
      <div className="seasonal-container">

        {/* PAGE HEADER */}
        <header className="seasonal-header">
          <div className="seasonal-heading-content">
            <div className="seasonal-eyebrow">
              <Sprout size={19} />
              <span>ADMIN MANAGEMENT</span>
            </div>

            <h1>Seasonal Recommendations</h1>

            <p>
              Manage seasonal product preparation and consumption
              recommendations.
            </p>
          </div>

          <button
            type="button"
            className="seasonal-primary-button"
            onClick={openCreateForm}
          >
            <Plus size={19} />
            Add Recommendation
          </button>
        </header>

        {/* NOTIFICATIONS */}
        {error && (
          <div className="seasonal-alert seasonal-error">
            <CircleAlert size={19} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="seasonal-alert seasonal-success">
            <CheckCircle2 size={19} />
            <span>{success}</span>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <section className="seasonal-stats">
          <article className="seasonal-stat-card">
            <div className="seasonal-stat-icon total-icon">
              <CalendarDays size={21} />
            </div>
            <div>
              <p>Total Recommendations</p>
              <h2>{recommendations.length}</h2>
            </div>
          </article>

          <article className="seasonal-stat-card">
            <div className="seasonal-stat-icon active-icon">
              <CheckCircle2 size={21} />
            </div>
            <div>
              <p>Active Recommendations</p>
              <h2>{activeCount}</h2>
            </div>
          </article>

          <article className="seasonal-stat-card">
            <div className="seasonal-stat-icon inactive-icon">
              <CircleAlert size={21} />
            </div>
            <div>
              <p>Inactive Recommendations</p>
              <h2>{inactiveCount}</h2>
            </div>
          </article>
        </section>

        {/* FORM */}
        {showForm && (
          <section className="seasonal-form-card">
            <div className="seasonal-form-heading">
              <div>
                <h2>
                  {editingId !== null
                    ? "Edit Recommendation"
                    : "Create Recommendation"}
                </h2>
                <p>
                  Configure the product and its seasonal information.
                </p>
              </div>

              <button
                type="button"
                className="seasonal-close-button"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="seasonal-field">
                <label htmlFor="seasonal-product">Product</label>
                <select
                  id="seasonal-product"
                  value={form.productId || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      productId: Number(e.target.value),
                    })
                  }
                  required
                >
                  <option value="">Select a product</option>
                  {products.map((product: Product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="seasonal-form-grid">
                <div className="seasonal-field">
                  <label htmlFor="preparation-season">
                    Preparation Season
                  </label>
                  <select
                    id="preparation-season"
                    value={form.preparationSeason}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        preparationSeason: e.target.value as Season,
                      })
                    }
                  >
                    {SEASONS.map((season) => (
                      <option key={season} value={season}>
                        {seasonLabel(season)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="seasonal-field">
                  <label htmlFor="consumption-season">
                    Consumption Season
                  </label>
                  <select
                    id="consumption-season"
                    value={form.consumptionSeason}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        consumptionSeason: e.target.value as Season,
                      })
                    }
                  >
                    {SEASONS.map((season) => (
                      <option key={season} value={season}>
                        {seasonLabel(season)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="seasonal-form-grid">
                <div className="seasonal-field">
                  <label htmlFor="preparation-reason">
                    Preparation Reason
                  </label>
                  <textarea
                    id="preparation-reason"
                    value={form.preparationReason}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        preparationReason: e.target.value,
                      })
                    }
                    rows={4}
                    placeholder="Why is this product prepared in this season?"
                  />
                </div>

                <div className="seasonal-field">
                  <label htmlFor="consumption-reason">
                    Consumption Reason
                  </label>
                  <textarea
                    id="consumption-reason"
                    value={form.consumptionReason}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        consumptionReason: e.target.value,
                      })
                    }
                    rows={4}
                    placeholder="Why is this product consumed in this season?"
                  />
                </div>
              </div>

              <label className="seasonal-checkbox">
                <input
                  type="checkbox"
                  checked={Boolean(form.active)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      active: e.target.checked,
                    })
                  }
                />
                <span>Active recommendation</span>
              </label>

              <div className="seasonal-form-actions">
                <button
                  type="submit"
                  className="seasonal-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Update Recommendation"
                      : "Create Recommendation"}
                </button>

                <button
                  type="button"
                  className="seasonal-secondary-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* FILTER TOOLBAR */}
        <section className="seasonal-toolbar">
          <div className="seasonal-search">
            <Search size={19} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product or season..."
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={17} />
              </button>
            )}
          </div>

          <select
            className="seasonal-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="ALL">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          <button
            type="button"
            className="seasonal-refresh-button"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "seasonal-spinning" : ""}
            />
            Refresh
          </button>
        </section>

        {/* RECOMMENDATIONS TABLE */}
        <section className="seasonal-table-card">
          <div className="seasonal-table-heading">
            <div>
              <h2>All Recommendations</h2>
              <p>View and manage your seasonal product recommendations.</p>
            </div>
            <span className="seasonal-result-count">
              {filteredRecommendations.length} results
            </span>
          </div>

          {loading ? (
            <div className="seasonal-empty-state">
              <RefreshCw size={26} className="seasonal-spinning" />
              <p>Loading recommendations...</p>
            </div>
          ) : filteredRecommendations.length === 0 ? (
            <div className="seasonal-empty-state">
              <Sprout size={32} />
              <h3>No recommendations found</h3>
              <p>
                Try changing your search or create a new recommendation.
              </p>
            </div>
          ) : (
            <div className="seasonal-table-scroll">
              <table className="seasonal-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Preparation</th>
                    <th>Consumption</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th className="seasonal-actions-heading">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRecommendations.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="seasonal-product-cell">
                          <strong>{item.productName}</strong>
                          <span>Product ID: {item.productId}</span>
                        </div>
                      </td>

                      <td>
                        <span className="seasonal-season-tag preparation-tag">
                          {seasonLabel(item.preparationSeason)}
                        </span>
                      </td>

                      <td>
                        <span className="seasonal-season-tag consumption-tag">
                          {seasonLabel(item.consumptionSeason)}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`seasonal-status ${
                            item.active
                              ? "status-active"
                              : "status-inactive"
                          }`}
                        >
                          <span />
                          {item.active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="seasonal-date">
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString()
                          : "—"}
                      </td>

                      <td>
                        <div className="seasonal-row-actions">
                          <button
                            type="button"
                            className="seasonal-edit-action"
                            onClick={() => openEditForm(item)}
                            title="Edit recommendation"
                            aria-label={`Edit ${item.productName}`}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            className="seasonal-delete-action"
                            onClick={() => handleDelete(item.id)}
                            title="Delete recommendation"
                            aria-label={`Delete ${item.productName}`}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="seasonal-footer">
          Showing {filteredRecommendations.length} of{" "}
          {recommendations.length} recommendations
        </footer>
      </div>
    </main>
  );
}
