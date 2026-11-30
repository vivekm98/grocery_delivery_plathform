import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Zap,
  ShieldCheck,
  Leaf,
  ArrowRight,
  ShoppingCart,
  Truck,
  UserCheck,
  Search,
  Star,
  Clock,
  Plus,
} from "lucide-react";
import axiosInstance from "./axiosInstance";
import Footer from "./Footer";
import { AuthContext } from "./AuthProvider";
import { useCart } from "./CartContext";
import { useToast } from "./ToastContext";

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [heroSearch, setHeroSearch] = useState("");

  const navigate = useNavigate();
  const { isLoggedIn } = useContext(AuthContext);
  const { refreshCartCount } = useCart();
  const { showToast } = useToast();

  useEffect(() => {
    Promise.all([
      axiosInstance.get("/categories/"),
      axiosInstance.get("/products/?page=1"),
    ])
      .then(([catRes, prodRes]) => {
        setCategories(catRes.data || []);
        const items = prodRes.data.results || prodRes.data || [];
        setFeaturedProducts(items.slice(0, 4));
      })
      .catch(() => {
        // Silently ignore if backend is offline on initial render
      });
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    navigate("/dashboard");
  };

  const handleAddToCart = async (e, productId, productName) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      showToast("Please sign in to add items to your cart.", "error");
      navigate("/login");
      return;
    }
    try {
      await axiosInstance.post("/cart/add/", { product_id: productId, quantity: 1 });
      await refreshCartCount();
      showToast(`${productName} added to cart!`);
    } catch {
      showToast("Please sign in to continue.", "error");
      navigate("/login");
    }
  };

  return (
    <>
      {/* 1. BIGGER, AIRY HERO SECTION */}
      <section className="fm-hero py-5">
        <div className="container py-lg-5">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="fm-pill-badge mb-3">
                <Zap size={14} />
                <span>Express 15-Minute Grocery Delivery</span>
              </div>

              <h1
                className="display-4 fw-bold mb-3"
                style={{ letterSpacing: "-1.5px", lineHeight: 1.1 }}
              >
                Fresh Groceries,{" "}
                <span style={{ color: "var(--fm-primary)" }}>Delivered Fast</span>{" "}
                to Your Door.
              </h1>

              <p className="lead text-muted mb-4" style={{ fontSize: "1.12rem", maxWidth: "520px" }}>
                Order farm-fresh fruits, organic vegetables, dairy, and bakery favorites
                online with real-time stock and instant doorstep delivery.
              </p>

              {/* HERO SEARCH BAR */}
              <form
                onSubmit={handleHeroSearch}
                className="fm-search-wrap d-flex align-items-center gap-2 mb-4"
                style={{ maxWidth: "500px" }}
              >
                <Search size={18} className="text-muted flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search mangoes, milk, spinach, bread..."
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                />
                <button type="submit" className="btn btn-fm-primary rounded-pill px-4 py-2 flex-shrink-0">
                  Explore
                </button>
              </form>

              <div className="d-flex flex-wrap gap-3 mb-4">
                <Link
                  to="/dashboard"
                  className="btn btn-fm-primary btn-lg d-inline-flex align-items-center gap-2 px-4"
                >
                  <span>Browse Storefront</span>
                  <ArrowRight size={18} />
                </Link>
                {!isLoggedIn && (
                  <Link to="/register" className="btn btn-fm-outline btn-lg px-4">
                    Create Free Account
                  </Link>
                )}
              </div>

              {/* STATS STRIP */}
              <div className="row g-3 pt-2" style={{ maxWidth: "460px" }}>
                <div className="col-4">
                  <div className="fw-bold fs-5 text-dark">15 min</div>
                  <div className="text-muted small">Avg. Delivery</div>
                </div>
                <div className="col-4">
                  <div className="fw-bold fs-5 text-dark">100%</div>
                  <div className="text-muted small">Farm Fresh</div>
                </div>
                <div className="col-4">
                  <div className="fw-bold fs-5 text-dark d-flex align-items-center gap-1">
                    4.9 <Star size={16} className="text-warning" fill="#f59e0b" />
                  </div>
                  <div className="text-muted small">Customer Rating</div>
                </div>
              </div>
            </div>

            {/* RIGHT VISUAL CARD */}
            <div className="col-lg-6 text-center">
              <div
                className="fm-card p-4 p-lg-5 position-relative mx-auto"
                style={{ borderRadius: "32px", maxWidth: "480px", background: "#ffffff" }}
              >
                <img
                  src="https://cdn-icons-png.flaticon.com/512/3081/3081559.png"
                  alt="FreshMart Grocery Delivery"
                  className="img-fluid my-2"
                  style={{ maxHeight: "340px" }}
                />

                <div
                  className="fm-card px-3 py-2 position-absolute top-0 end-0 m-3 d-flex align-items-center gap-2"
                  style={{ borderRadius: "14px" }}
                >
                  <Clock size={16} className="text-success" />
                  <span className="small fw-bold text-dark">Open 6 AM – 11 PM</span>
                </div>

                <div
                  className="fm-card px-3 py-2 position-absolute bottom-0 start-0 m-3 d-flex align-items-center gap-2"
                  style={{ borderRadius: "14px" }}
                >
                  <span className="badge bg-success rounded-pill">FREE</span>
                  <span className="small fw-bold text-dark">Delivery on all orders</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. LIVE CATEGORIES SHOWCASE */}
      {categories.length > 0 && (
        <section className="py-5 bg-white border-bottom">
          <div className="container py-2">
            <div className="d-flex justify-content-between align-items-end mb-4">
              <div>
                <span className="text-success fw-bold small text-uppercase">Aisles</span>
                <h2 className="fw-bold mb-0 mt-1">Shop by Category</h2>
              </div>
              <Link to="/dashboard" className="text-success fw-semibold small d-inline-flex align-items-center gap-1">
                <span>View All</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="row g-4">
              {categories.map((cat) => (
                <div key={cat.id} className="col-6 col-md-3">
                  <div
                    className="fm-card fm-card-hover p-4 text-center h-100"
                    style={{ cursor: "pointer" }}
                    onClick={() => navigate(`/category/${cat.id}`)}
                  >
                    <div
                      className="rounded-circle overflow-hidden mx-auto mb-3 bg-light"
                      style={{ width: 96, height: 96 }}
                    >
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-100 h-100"
                        style={{ objectFit: "cover" }}
                      />
                    </div>
                    <h6 className="fw-bold mb-1">{cat.name}</h6>
                    <p className="text-muted small mb-0 text-truncate">{cat.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. LIVE FRESH PICKS TODAY */}
      {featuredProducts.length > 0 && (
        <section className="py-5">
          <div className="container py-2">
            <div className="d-flex justify-content-between align-items-end mb-4">
              <div>
                <span className="text-success fw-bold small text-uppercase">Trending Now</span>
                <h2 className="fw-bold mb-0 mt-1">Fresh Picks Today</h2>
              </div>
              <Link to="/dashboard" className="btn btn-fm-outline btn-sm rounded-pill px-3">
                See Full Catalog
              </Link>
            </div>

            <div className="row g-4">
              {featuredProducts.map((product) => (
                <div key={product.id} className="col-6 col-md-3">
                  <div
                    className="fm-card fm-card-hover h-100 d-flex flex-column overflow-hidden"
                    style={{ cursor: "pointer" }}
                    onClick={() => navigate(`/product/${product.id}`)}
                  >
                    <div className="bg-light p-3 text-center" style={{ height: "190px" }}>
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-100 w-100"
                        style={{ objectFit: "contain" }}
                      />
                    </div>
                    <div className="p-3 d-flex flex-column flex-grow-1">
                      <span className="text-muted small mb-1">{product.category_name}</span>
                      <h6 className="fw-bold mb-2 text-truncate">{product.name}</h6>
                      <div className="mt-auto d-flex justify-content-between align-items-center pt-2">
                        <div>
                          <span className="fw-bold fs-5 text-success">₹{product.price}</span>
                          <span className="text-muted small"> / {product.unit_name}</span>
                        </div>
                        <button
                          className="btn btn-fm-primary btn-sm px-3 py-2 d-flex align-items-center gap-1"
                          onClick={(e) => handleAddToCart(e, product.id, product.name)}
                        >
                          <Plus size={15} />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. WHY FRESHMART */}
      <section className="py-5 bg-white border-top border-bottom">
        <div className="container py-3">
          <div className="text-center mb-5">
            <span className="text-success fw-bold small text-uppercase">Why FreshMart</span>
            <h2 className="fw-bold mt-1">Built for Speed, Freshness & Trust</h2>
          </div>

          <div className="row g-4">
            <div className="col-md-4">
              <div className="fm-card fm-card-hover h-100 p-4">
                <div className="fm-brand-icon mb-3" style={{ width: 48, height: 48 }}>
                  <Leaf size={22} />
                </div>
                <h5 className="fw-bold">Farm-Fresh Quality</h5>
                <p className="text-muted small mb-0">
                  Handpicked fruits, organic veggies, and dairy sourced directly from local farms every morning.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="fm-card fm-card-hover h-100 p-4">
                <div className="fm-brand-icon mb-3" style={{ width: 48, height: 48 }}>
                  <Zap size={22} />
                </div>
                <h5 className="fw-bold">Lightning Delivery</h5>
                <p className="text-muted small mb-0">
                  Smart inventory management and quick dispatch ensure your groceries arrive fresh in minutes.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="fm-card fm-card-hover h-100 p-4">
                <div className="fm-brand-icon mb-3" style={{ width: 48, height: 48 }}>
                  <ShieldCheck size={22} />
                </div>
                <h5 className="fw-bold">Secure & Reliable</h5>
                <p className="text-muted small mb-0">
                  Email OTP verification, JWT authentication, and live order status updates from checkout to door.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section className="py-5">
        <div className="container py-3">
          <div className="text-center mb-5">
            <span className="text-success fw-bold small text-uppercase">Simple Process</span>
            <h2 className="fw-bold mt-1">From Cart to Kitchen in 3 Steps</h2>
          </div>

          <div className="row g-4 text-center">
            <div className="col-md-4">
              <div className="fm-card p-4 h-100">
                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-10 text-success mb-3"
                  style={{ width: 64, height: 64 }}
                >
                  <UserCheck size={28} />
                </div>
                <h5 className="fw-bold">1. Browse & Verify</h5>
                <p className="text-muted small mb-0">
                  Explore fresh groceries freely and verify with Email OTP when ready to order.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="fm-card p-4 h-100">
                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-10 text-success mb-3"
                  style={{ width: 64, height: 64 }}
                >
                  <ShoppingCart size={28} />
                </div>
                <h5 className="fw-bold">2. Fill Your Basket</h5>
                <p className="text-muted small mb-0">
                  Add fruits, veggies, dairy, and pantry essentials with live stock checks.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="fm-card p-4 h-100">
                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-10 text-success mb-3"
                  style={{ width: 64, height: 64 }}
                >
                  <Truck size={28} />
                </div>
                <h5 className="fw-bold">3. Fast Delivery</h5>
                <p className="text-muted small mb-0">
                  Checkout in seconds and track your order live until it reaches your door.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION */}
      <section className="py-5">
        <div className="container">
          <div
            className="p-5 text-center text-white rounded-4 shadow"
            style={{ background: "linear-gradient(135deg, #064e3b, #059669)" }}
          >
            <h2 className="fw-bold mb-2">Ready to Skip the Supermarket Line?</h2>
            <p className="mb-4 opacity-75">
              Start browsing FreshMart today and get daily essentials delivered in minutes.
            </p>
            <div className="d-flex justify-content-center gap-3 flex-wrap">
              <Link to="/dashboard" className="btn btn-light text-success fw-bold btn-lg rounded-pill px-4">
                Shop Now
              </Link>
              {!isLoggedIn && (
                <Link to="/register" className="btn btn-outline-light fw-bold btn-lg rounded-pill px-4">
                  Create Free Account
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default Home;
