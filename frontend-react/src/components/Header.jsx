import { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Clock,
  LayoutGrid,
  LogOut,
  MapPin,
  Package,
  Phone,
  Repeat,
  Search,
  ShoppingBag,
  ShoppingCart,
  Truck,
  User,
  Zap,
} from "lucide-react";
import { AuthContext } from "./AuthProvider";
import { useCart } from "./CartContext";
import axiosInstance from "./axiosInstance";

const Header = () => {
  const { isLoggedIn, setIsLoggedIn } = useContext(AuthContext);
  const { cartCount } = useCart();
  const [accountOpen, setAccountOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCat, setSelectedCat] = useState("all");

  const accountRef = useRef(null);
  const catRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    axiosInstance
      .get("/categories/")
      .then((res) => setCategories(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
      if (catRef.current && !catRef.current.contains(e.target)) {
        setCatOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setAccountOpen(false);
    setCatOpen(false);
    setMobileNavOpen(false);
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

  const handleHeaderSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (selectedCat !== "all" && !q) {
      navigate(`/category/${selectedCat}`);
      return;
    }
    navigate(q ? `/dashboard?search=${encodeURIComponent(q)}` : "/dashboard");
  };

  const isActive = (path) => (location.pathname === path ? "active" : "");

  return (
    <header className="bg-white sticky-top shadow-sm" style={{ zIndex: 1030 }}>
      {/* TOP UTILITY STRIP */}
      <div className="grocify-topbar d-none d-md-block py-1">
        <div className="container d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-4">
            <span className="d-inline-flex align-items-center gap-1">
              <MapPin size={13} className="text-success" />
              <span>Maharashtra, India</span>
            </span>
            <span className="d-inline-flex align-items-center gap-1">
              <Truck size={13} className="text-success" />
              <span>Free Delivery on all orders</span>
            </span>
          </div>
          <div className="d-flex align-items-center gap-4">
            <span className="d-inline-flex align-items-center gap-1">
              <Phone size={13} className="text-success" />
              <span>+91 93700 90497</span>
            </span>
            <span className="d-inline-flex align-items-center gap-1">
              <Clock size={13} className="text-success" />
              <span>Mon – Sun: 6:00 AM – 11:00 PM</span>
            </span>
          </div>
        </div>
      </div>

      {/* MAIN HEADER BAR */}
      <div className="border-bottom py-2">
        <div className="container d-flex align-items-center justify-content-between gap-2 gap-md-3">
          {/* Brand */}
          <Link
            className="navbar-brand d-flex align-items-center gap-2 fw-bold text-dark"
            to="/"
          >
            <span className="fm-brand-icon">
              <ShoppingBag size={20} />
            </span>
            <div>
              <div style={{ letterSpacing: "-0.5px", fontSize: "1.3rem", lineHeight: 1 }}>
                Groc<span style={{ color: "#166534" }}>ify</span>
              </div>
              <div className="text-muted fw-normal" style={{ fontSize: "0.68rem" }}>
                Fresh. Quality. Everyday.
              </div>
            </div>
          </Link>

          {/* Search + Category Select */}
          <form
            onSubmit={handleHeaderSearch}
            className="d-none d-lg-flex align-items-center border rounded-3 overflow-hidden flex-grow-1"
            style={{ maxWidth: "520px", background: "#f8fafc" }}
          >
            <input
              type="text"
              className="form-control border-0 bg-transparent shadow-none py-2 px-3 small"
              placeholder="Search for products, categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="form-select border-0 border-start bg-transparent shadow-none small text-muted"
              style={{ width: "145px" }}
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              aria-label="Filter category"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="btn px-3 py-2 text-white rounded-0"
              style={{ background: "#14532d" }}
              aria-label="Search"
            >
              <Search size={17} />
            </button>
          </form>

          {/* Account & Cart Actions */}
          <div className="d-flex align-items-center gap-2">
            <div className="position-relative" ref={accountRef}>
              {isLoggedIn ? (
                <>
                  <button
                    type="button"
                    className="btn btn-light border rounded-pill px-3 py-2 d-inline-flex align-items-center gap-2 small fw-semibold"
                    aria-label="Account menu"
                    aria-expanded={accountOpen}
                    onClick={() => setAccountOpen((prev) => !prev)}
                  >
                    <User size={17} className="text-success" />
                    <span className="d-none d-sm-inline">My Account</span>
                    <ChevronDown size={14} className="text-muted" />
                  </button>

                  {accountOpen && (
                    <div
                      className="fm-card position-absolute end-0 mt-2 py-2 shadow-lg"
                      style={{ top: "100%", minWidth: "190px", zIndex: 1050 }}
                    >
                      <Link
                        to="/profile"
                        className="dropdown-item px-3 py-2 d-flex align-items-center gap-2 small fw-semibold text-dark"
                        onClick={() => setAccountOpen(false)}
                      >
                        <User size={15} className="text-success" />
                        <span>My Profile</span>
                      </Link>
                      <Link
                        to="/orders"
                        className="dropdown-item px-3 py-2 d-flex align-items-center gap-2 small fw-semibold text-dark"
                        onClick={() => setAccountOpen(false)}
                      >
                        <Package size={15} className="text-success" />
                        <span>My Orders</span>
                      </Link>
                      <Link
                        to="/subscriptions"
                        className="dropdown-item px-3 py-2 d-flex align-items-center gap-2 small fw-semibold text-dark"
                        onClick={() => setAccountOpen(false)}
                      >
                        <Repeat size={15} className="text-success" />
                        <span>Subscriptions</span>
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
                <div className="d-flex align-items-center gap-2">
                  <Link
                    to="/login"
                    className="btn btn-light border rounded-pill px-3 py-2 small fw-semibold d-inline-flex align-items-center gap-1"
                  >
                    <User size={15} className="text-success" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    to="/register"
                    className="btn text-white rounded-pill px-3 py-2 small fw-semibold d-none d-sm-inline-flex"
                    style={{ background: "#14532d" }}
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/cart"
              className="btn btn-light border rounded-pill px-2 px-sm-3 py-2 d-inline-flex align-items-center gap-1 gap-sm-2 small fw-semibold position-relative"
            >
              <ShoppingCart size={17} className="text-success" />
              <span className="d-none d-sm-inline">My Cart</span>
              <span
                className="badge rounded-pill text-white"
                style={{ background: "#166534", fontSize: "0.72rem" }}
              >
                {isLoggedIn ? cartCount : 0}
              </span>
            </Link>
          </div>
        </div>

        {/* MOBILE / TABLET SEARCH BAR */}
        <div className="container d-lg-none mt-2">
          <form
            onSubmit={handleHeaderSearch}
            className="d-flex align-items-center border rounded-3 overflow-hidden"
            style={{ background: "#f8fafc" }}
          >
            <input
              type="text"
              className="form-control border-0 bg-transparent shadow-none py-2 px-3 small"
              placeholder="Search groceries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button
              type="submit"
              className="btn px-3 py-2 text-white rounded-0"
              style={{ background: "#14532d" }}
              aria-label="Search"
            >
              <Search size={16} />
            </button>
          </form>
        </div>
      </div>

      {/* NAVIGATION STRIP */}
      <nav className="navbar navbar-expand-lg py-2 border-bottom bg-white">
        <div className="container">
          {/* Shop by Categories Dropdown */}
          <div className="position-relative" ref={catRef}>
            <button
              type="button"
              className="grocify-cat-btn d-inline-flex align-items-center gap-2"
              onClick={() => setCatOpen((prev) => !prev)}
            >
              <LayoutGrid size={16} />
              <span>Shop by Categories</span>
              <ChevronDown size={15} />
            </button>

            {catOpen && (
              <div
                className="fm-card position-absolute start-0 mt-2 py-2 shadow-lg"
                style={{ top: "100%", minWidth: "230px", zIndex: 1050 }}
              >
                <Link
                  to="/dashboard"
                  className="dropdown-item px-3 py-2 small fw-semibold text-dark"
                  onClick={() => setCatOpen(false)}
                >
                  All Groceries
                </Link>
                <hr className="my-1" />
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.id}`}
                    className="dropdown-item px-3 py-2 small text-dark d-flex align-items-center gap-2"
                    onClick={() => setCatOpen(false)}
                  >
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="rounded-circle bg-light"
                      style={{ width: 22, height: 22, objectFit: "cover" }}
                    />
                    <span>{cat.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <button
            className="navbar-toggler border-0 shadow-none"
            type="button"
            aria-controls="navbarNav"
            aria-expanded={mobileNavOpen}
            aria-label="Toggle navigation"
            onClick={() => setMobileNavOpen((prev) => !prev)}
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div
            className={`collapse navbar-collapse justify-content-between ms-lg-4 ${
              mobileNavOpen ? "show" : ""
            }`}
            id="navbarNav"
          >
            <ul className="navbar-nav align-items-lg-center gap-1 mt-3 mt-lg-0">
              <li className="nav-item">
                <Link
                  className={`nav-link fm-nav-link ${isActive("/")}`}
                  to="/"
                  onClick={() => setMobileNavOpen(false)}
                >
                  Shop
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  className={`nav-link fm-nav-link ${isActive("/orders")}`}
                  to="/orders"
                  onClick={() => setMobileNavOpen(false)}
                >
                  Orders
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  className={`nav-link fm-nav-link ${isActive("/subscriptions")}`}
                  to="/subscriptions"
                  onClick={() => setMobileNavOpen(false)}
                >
                  Subscriptions
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  className={`nav-link fm-nav-link ${isActive("/support")}`}
                  to="/support"
                  onClick={() => setMobileNavOpen(false)}
                >
                  Support
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  className={`nav-link fm-nav-link ${isActive("/contact")}`}
                  to="/contact"
                  onClick={() => setMobileNavOpen(false)}
                >
                  Contact Us
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  className={`nav-link fm-nav-link ${isActive("/privacy-policy")}`}
                  to="/privacy-policy"
                  onClick={() => setMobileNavOpen(false)}
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>

            <Link
              to="/dashboard"
              className="grocify-flash-pill mt-2 mt-lg-0"
              onClick={() => setMobileNavOpen(false)}
            >
              <Zap size={14} />
              <span>FLASH DEALS</span>
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
