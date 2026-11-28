
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  seasonalRecommendationService,
  type Product,
  type Season,
  type SeasonalRecommendation,
  type SeasonalRecommendationRequest
} from "../services/seasonalRecommendationService";

const seasons: Season[] = [
  "SUMMER",
  "MONSOON",
  "WINTER",
  "YEAR_ROUND"
];

const emptyForm: SeasonalRecommendationRequest = {
  productId: 0,
  preparationSeason: "SUMMER",
  consumptionSeason: "YEAR_ROUND",
  preparationReason: "",
  consumptionReason: "",
  active: true
};

export default function SeasonalRecommendationManagement() {
  const [recommendations, setRecommendations] =
    useState<SeasonalRecommendation[]>([]);

  const [products, setProducts] = useState<Product[]>([]);

  const [form, setForm] =
    useState<SeasonalRecommendationRequest>(emptyForm);

  const [editingId, setEditingId] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load products and seasonal recommendations
  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [recommendationData, productData] = await Promise.all([
        seasonalRecommendationService.getAll(),
        seasonalRecommendationService.getProducts()
      ]);

      setRecommendations(recommendationData);
      setProducts(productData);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Unable to load seasonal recommendation data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  // Handle form fields
  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: name === "productId" ? Number(value) : value
    }));
  };

  // Reset form
  const resetForm = () => {
    setForm({ ...emptyForm });
    setEditingId(null);
    setError("");
    setSuccess("");
  };

  // Create or update recommendation
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.productId) {
      setError("Please select a product.");
      return;
    }

    setSaving(true);

    try {
      if (editingId !== null) {
        await seasonalRecommendationService.update(editingId, form);
        setSuccess("Seasonal recommendation updated successfully.");
      } else {
        await seasonalRecommendationService.create(form);
        setSuccess("Seasonal recommendation created successfully.");
      }

      resetForm();
      await loadData();

    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Unable to save seasonal recommendation."
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit existing recommendation
  const handleEdit = async (id: number) => {
    setError("");
    setSuccess("");

    try {
      const item = await seasonalRecommendationService.getById(id);

      setForm({
        productId: item.productId,
        preparationSeason: item.preparationSeason,
        consumptionSeason: item.consumptionSeason,
        preparationReason: item.preparationReason || "",
        consumptionReason: item.consumptionReason || "",
        active: item.active
      });

      setEditingId(id);

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });

    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Unable to load recommendation details."
      );
    }
  };

  // Delete recommendation
  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this seasonal assignment?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await seasonalRecommendationService.delete(id);

      setSuccess("Seasonal recommendation deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await loadData();

    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Unable to delete seasonal recommendation."
      );
    }
  };

  // Statistics
  const activeCount = recommendations.filter(
    item => item.active
  ).length;

  const inactiveCount = recommendations.length - activeCount;

  // Format season labels
  const getSeasonLabel = (season: Season) =>
    season.replace("_", " ");

  return (
    <div className="seasonal-page">
      <div className="seasonal-container">

        {/* Header */}
        <div className="seasonal-header">
          <div>
            <h1>Seasonal Recommendations</h1>
            <p className="page-description">
              Manage products according to their preparation
              and consumption seasons.
            </p>
          </div>

          <button
            className="refresh-button"
            onClick={loadData}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Notifications */}
        {error && (
          <div className="notification error-message">
            {error}
          </div>
        )}

        {success && (
          <div className="notification success-message">
            {success}
          </div>
        )}

        {/* Statistics */}
        <div className="stats-grid">
          <StatCard
            title="Total Assignments"
            value={recommendations.length}
          />

          <StatCard
            title="Active Assignments"
            value={activeCount}
          />

          <StatCard
            title="Inactive Assignments"
            value={inactiveCount}
          />
        </div>

        {/* Create / Edit Form */}
        <div className="seasonal-panel">

          <div className="seasonal-form-heading">
            <div>
              <h2>
                {editingId !== null
                  ? "Edit Assignment"
                  : "Add Seasonal Assignment"}
              </h2>

              <p className="section-description">
                Select a product and assign its seasons.
              </p>
            </div>

            {editingId !== null && (
              <button
                type="button"
                className="secondary-button"
                onClick={resetForm}
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="seasonal-form-grid">

              {/* Product */}
              <div className="form-group">
                <label htmlFor="productId">Select Product *</label>

                <select
                  id="productId"
                  name="productId"
                  value={form.productId}
                  onChange={handleChange}
                  required
                >
                  <option value={0} disabled>
                    Choose a product
                  </option>

                  {products.map(product => (
                    <option
                      key={product.id}
                      value={product.id}
                    >
                      {product.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Preparation Season */}
              <div className="form-group">
                <label htmlFor="preparationSeason">
                  Preparation Season *
                </label>

                <select
                  id="preparationSeason"
                  name="preparationSeason"
                  value={form.preparationSeason}
                  onChange={handleChange}
                  required
                >
                  {seasons.map(season => (
                    <option key={season} value={season}>
                      {getSeasonLabel(season)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Consumption Season */}
              <div className="form-group">
                <label htmlFor="consumptionSeason">
                  Consumption Season *
                </label>

                <select
                  id="consumptionSeason"
                  name="consumptionSeason"
                  value={form.consumptionSeason}
                  onChange={handleChange}
                  required
                >
                  {seasons.map(season => (
                    <option key={season} value={season}>
                      {getSeasonLabel(season)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Active Status */}
              <div className="active-toggle">
                <input
                  type="checkbox"
                  id="active"
                  checked={form.active}
                  onChange={event =>
                    setForm(previous => ({
                      ...previous,
                      active: event.target.checked
                    }))
                  }
                />

                <label htmlFor="active">
                  Active recommendation
                </label>
              </div>

              {/* Preparation Reason */}
              <div className="form-group">
                <label htmlFor="preparationReason">
                  Preparation Reason
                </label>

                <textarea
                  id="preparationReason"
                  name="preparationReason"
                  value={form.preparationReason}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Why is this product prepared in this season?"
                />
              </div>

              {/* Consumption Reason */}
              <div className="form-group">
                <label htmlFor="consumptionReason">
                  Consumption Reason
                </label>

                <textarea
                  id="consumptionReason"
                  name="consumptionReason"
                  value={form.consumptionReason}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Why is this product consumed in this season?"
                />
              </div>

            </div>

            {/* Form Actions */}
            <div className="seasonal-form-actions">
              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId !== null
                    ? "Update Assignment"
                    : "Save Assignment"}
              </button>

              <button
                type="button"
                className="secondary-button"
                onClick={resetForm}
              >
                Clear Form
              </button>
            </div>
          </form>
        </div>

        {/* Assignment Table */}
        <div className="seasonal-panel">
          <h2>All Seasonal Assignments</h2>

          {loading ? (
            <div className="empty-state">
              Loading recommendations...
            </div>
          ) : recommendations.length === 0 ? (
            <div className="empty-state">
              No seasonal assignments found.
              Add your first assignment above.
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Preparation</th>
                    <th>Consumption</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {recommendations.map(item => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.productName}</strong>
                        <div className="product-id">
                          ID: {item.productId}
                        </div>
                      </td>

                      <td>
                        <span className="season-tag preparation-tag">
                          {getSeasonLabel(item.preparationSeason)}
                        </span>
                      </td>

                      <td>
                        <span className="season-tag consumption-tag">
                          {getSeasonLabel(item.consumptionSeason)}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`season-tag ${
                            item.active
                              ? "status-active"
                              : "status-inactive"
                          }`}
                        >
                          {item.active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <button
                          className="edit-action"
                          onClick={() => handleEdit(item.id)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-action"
                          onClick={() => handleDelete(item.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

// Statistics Card Component
function StatCard({
  title,
  value
}: {
  title: string;
  value: number;
}) {
  return (
    <div className="stat-card">
      <p>{title}</p>
      <p>{value}</p>
    </div>
  );
}
