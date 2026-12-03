
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  UserRound,
  Package,
  ShoppingCart,
  ClipboardList,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import Navbar from "../components/Navbar";
import HybridRecommendationSection from "../components/HybridRecommendationSection";
import SeasonalRecommendationSection from "../components/SeasonalRecommendationSection";

export default function Dashboard() {
  const { user } = useAuth();
  const { cartCount } = useCart();

  return (
    <>
      {/* Shared Navbar */}
      <Navbar />

      <main className="dashboard-page">
        <div className="dashboard-container">

          {/* Welcome Section */}
          <section className="dashboard-welcome">
            <div className="welcome-content">
              <span className="dashboard-eyebrow">
                <Sparkles size={15} />
                YOUR SHOPPING SPACE
              </span>

              <h1>
                Welcome, {user?.name || "Shopper"}!
              </h1>

              <p>
                You're successfully authenticated.
                 Discover products, manage your purchases,
                and enjoy shopping with ShopEase.
              </p>

              <Link to="/products" className="dashboard-shop-btn">
                <ShoppingBag size={19} />
                Start Shopping
                <ArrowRight size={17} />
              </Link>
            </div>

            <div className="welcome-visual">
              <div className="welcome-visual-circle">
                <ShoppingBag size={75} />
              </div>
            </div>
          </section>

          {/* Overview */}
          <section className="dashboard-overview">

            <div className="overview-card">
              <div className="overview-icon blue">
                <UserRound size={22} />
              </div>
              <div>
                <span>Account Type</span>
                <strong>{user?.role || "USER"}</strong>
              </div>
            </div>

            <div className="overview-card">
              <div className="overview-icon purple">
                <ShoppingCart size={22} />
              </div>
              <div>
                <span>Cart Items</span>
                <strong>{cartCount}</strong>
              </div>
            </div>

            <div className="overview-card">
              <div className="overview-icon green">
                <ShieldCheck size={22} />
              </div>
              <div>
                <span>Account Status</span>
                <strong>Authenticated</strong>
              </div>
            </div>

          </section>
          {/* Seasonal Recommendations */}
          <SeasonalRecommendationSection />

         <HybridRecommendationSection />

          {/* Quick Links */}
          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <span className="dashboard-section-label">
                QUICK ACCESS
              </span>

              <h2>Explore ShopEase</h2>

              <p>
                Everything you need, just one click away.
              </p>
            </div>

            <div className="dashboard-quick-links">

              <Link to="/products" className="quick-link-card">
                <div className="quick-link-icon blue">
                  <Package size={25} />
                </div>

                <h3>Explore Products</h3>

                <p>
                  Discover products from our collection and
                  find your favorites.
                </p>

                <div className="quick-link-footer">
                  Browse Products
                  <ArrowRight size={18} />
                </div>
              </Link>

              <Link to="/cart" className="quick-link-card">
                <div className="quick-link-icon purple">
                  <ShoppingCart size={25} />
                </div>

                <h3>Shopping Cart</h3>

                <p>
                  Review your selected products before
                  proceeding to checkout.
                </p>

                <div className="quick-link-footer">
                  {cartCount} Items in Cart
                  <ArrowRight size={18} />
                </div>
              </Link>

              <Link to="/orders" className="quick-link-card">
                <div className="quick-link-icon green">
                  <ClipboardList size={25} />
                </div>

                <h3>My Orders</h3>

                <p>
                  View your order history and manage
                  your purchases.
                </p>

                <div className="quick-link-footer">
                  View Orders
                  <ArrowRight size={18} />
                </div>
              </Link>

            </div>
          </section>

          {/* Account Information */}
          <section className="account-information">

            <div className="account-heading">
              <div className="account-heading-icon">
                <UserRound size={22} />
              </div>

              <div>
                <h2>Your Account Information</h2>
                <p>Your registered account details.</p>
              </div>
            </div>

            <div className="account-details-grid">

              <div className="account-detail">
                <span>Full Name</span>
                <strong>{user?.name || "Not available"}</strong>
              </div>

              <div className="account-detail">
                <span>Email Address</span>
                <strong>{user?.email || "Not available"}</strong>
              </div>

              <div className="account-detail">
                <span>Role</span>
                <strong>{user?.role || "USER"}</strong>
              </div>

              <div className="account-detail">
                <span>User ID</span>
                <strong>{user?.id ?? "Not available"}</strong>
              </div>

            </div>
          </section>

          {/* Admin Access */}
          {user?.role === "ADMIN" && (
            <section className="admin-dashboard-shortcut">
              <div>
                <ShieldCheck size={25} />

                <div>
                  <h3>Administrator Access</h3>
                  <p>Manage products and store inventory.</p>
                </div>
              </div>

              <Link to="/admin/products">
                Manage Products
                <ArrowRight size={17} />
              </Link>
            </section>
          )}

        </div>
      </main>
    </>
  );
}
