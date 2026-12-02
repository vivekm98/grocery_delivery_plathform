import { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShoppingBag, ShoppingCart, Package, LogOut, Home, Store, User } from "lucide-react";
import { AuthContext } from "./AuthProvider";
import { useCart } from "./CartContext";
import axiosInstance from "./axiosInstance";

const Header = () => {
  const { isLoggedIn, setIsLoggedIn } = useContext(AuthContext);
  const { cartCount } = useCart();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setAccountOpen(false);
  }, [location.pathname]);

  const logout = async () => {
    const refresh = localStorage.getItem("refreshToken");
    if (refresh) {
      try {
        await axiosInstance.post("/logout/", { refresh });
      } catch {
        // Proceed with local logout even if token was already expired
      }
    }
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setIsLoggedIn(false);
    navigate("/login");
  };

  const isActive = (path) => (location.pathname === path ? "active" : "");

  return (
    <nav className="navbar navbar-expand-lg fm-navbar py-2">
      <div className="container">
        {/* Brand */}
        <Link
          className="navbar-brand d-flex align-items-center gap-2 fw-bold text-dark"
          to={isLoggedIn ? "/dashboard" : "/"}
        >
          <span className="fm-brand-icon">
            <ShoppingBag size={20} />
          </span>
          <span style={{ letterSpacing: "-0.5px", fontSize: "1.25rem" }}>
            Groc<span style={{ color: "var(--fm-primary)" }}>ify</span>
          </span>
        </Link>

        {/* Mobile toggle */}
        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Nav links */}
        <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
          <ul className="navbar-nav align-items-lg-center gap-1 mt-3 mt-lg-0">
            {!isLoggedIn && (
              <li className="nav-item">
                <Link
                  className={`nav-link fm-nav-link d-flex align-items-center gap-1 ${isActive("/")}`}
                  to="/"
                >
                  <Home size={16} />
                  <span>Home</span>
                </Link>
              </li>
            )}

            <li className="nav-item">
              <Link
                className={`nav-link fm-nav-link d-flex align-items-center gap-1 ${isActive("/dashboard")}`}
                to="/dashboard"
              >
                <Store size={16} />
                <span>Shop</span>
              </Link>
            </li>

            <li className="nav-item">
              <Link
                className={`nav-link fm-nav-link d-flex align-items-center gap-1 ${isActive("/cart")}`}
                to="/cart"
              >
                <ShoppingCart size={16} />
                <span>Cart</span>
                {isLoggedIn && cartCount > 0 && (
                  <span className="badge bg-success rounded-pill ms-1">{cartCount}</span>
                )}
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link fm-nav-link d-flex align-items-center gap-1 ${isActive("/orders")}`}
                to="/orders"
              >
                <Package size={16} />
                <span>Orders</span>
              </Link>
            </li>

            <li className="nav-item ms-lg-2 mt-2 mt-lg-0 d-flex gap-2 position-relative" ref={accountRef}>
              {isLoggedIn ? (
                <>
                  <button
                    type="button"
                    className="btn btn-light border rounded-circle d-inline-flex align-items-center justify-content-center"
                    style={{ width: 40, height: 40 }}
                    aria-label="Account menu"
                    aria-expanded={accountOpen}
                    onClick={() => setAccountOpen((prev) => !prev)}
                  >
                    <User size={18} className="text-success" />
                  </button>

                  {accountOpen && (
                    <div
                      className="fm-card position-absolute end-0 mt-2 py-2 shadow-lg"
                      style={{ top: "100%", minWidth: "180px", zIndex: 1050 }}
                    >
                      <Link
                        to="/orders"
                        className="dropdown-item px-3 py-2 d-flex align-items-center gap-2 small fw-semibold text-dark"
                        onClick={() => setAccountOpen(false)}
                      >
                        <Package size={15} className="text-success" />
                        <span>My Orders</span>
                      </Link>
                      <Link
                        to="/cart"
                        className="dropdown-item px-3 py-2 d-flex align-items-center gap-2 small fw-semibold text-dark"
                        onClick={() => setAccountOpen(false)}
                      >
                        <ShoppingCart size={15} className="text-success" />
                        <span>My Cart</span>
                      </Link>
                      <hr className="my-1" />
                      <button
                        type="button"
                        className="dropdown-item px-3 py-2 d-flex align-items-center gap-2 small fw-semibold text-danger"
                        onClick={() => {
                          setAccountOpen(false);
                          logout();
                        }}
                      >
                        <LogOut size={15} />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <Link className="btn btn-fm-outline py-2 px-3" to="/login">
                    Login
                  </Link>
                  <Link className="btn btn-fm-primary py-2 px-3" to="/register">
                    Get Started
                  </Link>
                </>
              )}
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Header;
