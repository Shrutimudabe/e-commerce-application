
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  User,
  LogOut,
  Menu,
  X,
  Store,
  Package,
  LayoutDashboard,
  ClipboardList,
  ShieldCheck,
  Tags,
  Sprout,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { cartCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMobileMenu();
    navigate("/login");
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link ${isActive ? "active" : ""}`;

  return (
    <header className="navbar">
      <div className="navbar-container">

        {/* Logo */}
        <Link
          to={isAuthenticated ? "/dashboard" : "/login"}
          className="navbar-logo"
          onClick={closeMobileMenu}
        >
          <span className="navbar-logo-icon">
            <Store size={22} />
          </span>
          <span>ShopEase</span>
        </Link>

        {/* Desktop Navigation */}
        {isAuthenticated && (
          <nav className="navbar-links">
            <NavLink end to="/dashboard" className={navLinkClass}>
              <LayoutDashboard size={17} />
              Dashboard
            </NavLink>

            <NavLink to="/products" className={navLinkClass}>
              <Package size={17} />
              Products
            </NavLink>

            <NavLink to="/orders" className={navLinkClass}>
              <ClipboardList size={17} />
              My Orders
            </NavLink>

            {/* Admin Navigation */}
            {user?.role === "ADMIN" && (
              <>
                <NavLink
                  to="/admin/products"
                  className={navLinkClass}
                >
                  <ShieldCheck size={17} />
                  Admin Products
                </NavLink>

                <NavLink
                  to="/admin/categories"
                  className={navLinkClass}
                >
                  <Tags size={17} />
                  Categories
                </NavLink>

                <NavLink
                  to="/admin/seasonal-recommendations"
                  className={navLinkClass}
                >
                  <Sprout size={17} />
                  Seasonal Recommendations
                </NavLink>
              </>
            )}
          </nav>
        )}

        {/* Navbar Actions */}
        <div className="navbar-actions">
          {isAuthenticated && (
            <>
              {/* Shopping Cart */}
              <Link
                to="/cart"
                className="navbar-cart"
                title="Shopping Cart"
                aria-label={`Shopping cart with ${cartCount} items`}
              >
                <ShoppingCart size={21} />

                {cartCount > 0 && (
                  <span className="cart-badge">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </Link>

              {/* User Information */}
              <div className="navbar-user">
                <span className="navbar-avatar">
                  <User size={16} />
                </span>

                <span className="navbar-user-name">
                  {user?.name || user?.email || "User"}
                </span>
              </div>

              {/* Logout */}
              <button
                className="logout-btn"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                Logout
              </button>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X size={23} />
            ) : (
              <Menu size={23} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="mobile-menu">
          {isAuthenticated && (
            <>
              <NavLink
                end
                to="/dashboard"
                className="mobile-nav-link"
                onClick={closeMobileMenu}
              >
                Dashboard
              </NavLink>

              <NavLink
                to="/products"
                className="mobile-nav-link"
                onClick={closeMobileMenu}
              >
                Products
              </NavLink>

              <NavLink
                to="/orders"
                className="mobile-nav-link"
                onClick={closeMobileMenu}
              >
                My Orders
              </NavLink>

              <NavLink
                to="/cart"
                className="mobile-nav-link"
                onClick={closeMobileMenu}
              >
                Shopping Cart ({cartCount})
              </NavLink>

              {/* Mobile Admin Navigation */}
              {user?.role === "ADMIN" && (
                <>
                  <div className="mobile-admin-heading">
                    ADMIN MANAGEMENT
                  </div>

                  <NavLink
                    to="/admin/products"
                    className="mobile-nav-link"
                    onClick={closeMobileMenu}
                  >
                    <ShieldCheck size={17} />
                    Admin Products
                  </NavLink>

                  <NavLink
                    to="/admin/categories"
                    className="mobile-nav-link"
                    onClick={closeMobileMenu}
                  >
                    <Tags size={17} />
                    Categories
                  </NavLink>

                  <NavLink
                    to="/admin/seasonal-recommendations"
                    className="mobile-nav-link"
                    onClick={closeMobileMenu}
                  >
                    <Sprout size={17} />
                    Seasonal Recommendations
                  </NavLink>
                </>
              )}

              {/* Mobile User Information */}
              <div className="mobile-user-info">
                {user?.name || user?.email || "User"}
              </div>

              {/* Mobile Logout */}
              <button
                className="mobile-logout-btn"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                Logout
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
