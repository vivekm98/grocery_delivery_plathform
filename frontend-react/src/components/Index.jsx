import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BadgePercent,
  CheckCircle2,
  Clock,
  Leaf,
  Lock,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from "lucide-react";
import axiosInstance from "./axiosInstance";
import Footer from "./Footer";
import { AuthContext } from "./AuthProvider";
import { useCart } from "./CartContext";
import { useToast } from "./ToastContext";

const DISCOUNTS = [20, 15, 25, 20, 30, 15];

const Index = () => {
  const [categories, setCategories] = useState([]);
  const [deals, setDeals] = useState([]);
  const [newsletterEmail, setNewsletterEmail] = useState("");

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
        setCategories(Array.isArray(catRes.data) ? catRes.data : []);
        const items = Array.isArray(prodRes.data)
          ? prodRes.data
          : prodRes.data?.results || [];
        setDeals(items.slice(0, 6));
      })
      .catch(() => {});
  }, []);

  const handleAddToCart = async (e, productId, productName) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    try {
      await axiosInstance.post("/cart/add/", { product_id: productId, quantity: 1 });
      await refreshCartCount();
      showToast(`${productName} added to cart!`);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
      } else {
        showToast(err.response?.data?.error || "Could not add item to cart.", "error");
      }
    }
  };

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes("@")) {
      showToast("Please enter a valid email address.", "error");
      return;
    }
    showToast("Subscribed to Grocify exclusive deals!");
    setNewsletterEmail("");
  };

  return (
    <>
      {/* 1. HERO SECTION */}
      <section className="fm-hero py-5">
        <div className="container py-lg-3">
          <div className="row align-items-center g-4">
            <div className="col-lg-6">
              <div className="text-uppercase fw-bold small mb-2" style={{ color: "#166534", letterSpacing: "1px" }}>
                FRESHNESS YOU CAN TRUST
              </div>

              <h1
                className="fw-bold mb-3"
                style={{
                  fontSize: "clamp(1.95rem, 4.5vw, 3.25rem)",
                  letterSpacing: "-1.2px",
                  lineHeight: 1.08,
                }}
              >
                Fresh Groceries,{" "}
                <span className="d-block" style={{ color: "#166534" }}>
                  Better Living
                </span>
              </h1>

              <p className="lead text-muted mb-4" style={{ fontSize: "1.08rem", maxWidth: "490px" }}>
                Get the freshest fruits, organic vegetables, dairy, and daily essentials delivered straight to your doorstep.
              </p>

              <div className="d-flex flex-wrap gap-3 mb-4">
                <Link
                  to="/dashboard"
                  className="btn text-white btn-lg d-inline-flex align-items-center gap-2 px-4 fw-semibold"
                  style={{ background: "#14532d", borderRadius: "10px", fontSize: "0.95rem" }}
                >
                  <span>SHOP NOW</span>
                  <ArrowRight size={17} />
                </Link>
                <a
                  href="#deals"
                  className="btn btn-outline-dark btn-lg px-4 fw-semibold"
                  style={{ borderRadius: "10px", fontSize: "0.95rem" }}
                >
                  EXPLORE DEALS
                </a>
              </div>

              {/* 4 TRUST BADGES */}
              <div className="row g-3 pt-2">
                <div className="col-6 col-sm-3">
                  <div className="d-flex align-items-center gap-2">
                    <Leaf size={20} className="text-success flex-shrink-0" />
                    <div>
                      <div className="fw-bold" style={{ fontSize: "0.8rem" }}>Farm Fresh</div>
                      <div className="text-muted" style={{ fontSize: "0.7rem" }}>Quality Produce</div>
                    </div>
                  </div>
                </div>
                <div className="col-6 col-sm-3">
                  <div className="d-flex align-items-center gap-2">
                    <Truck size={20} className="text-success flex-shrink-0" />
                    <div>
                      <div className="fw-bold" style={{ fontSize: "0.8rem" }}>Free Delivery</div>
                      <div className="text-muted" style={{ fontSize: "0.7rem" }}>On all orders</div>
                    </div>
                  </div>
                </div>
                <div className="col-6 col-sm-3">
                  <div className="d-flex align-items-center gap-2">
                    <ShieldCheck size={20} className="text-success flex-shrink-0" />
                    <div>
                      <div className="fw-bold" style={{ fontSize: "0.8rem" }}>Secure Order</div>
                      <div className="text-muted" style={{ fontSize: "0.7rem" }}>100% Protected</div>
                    </div>
                  </div>
                </div>
                <div className="col-6 col-sm-3">
                  <div className="d-flex align-items-center gap-2">
                    <RotateCcw size={20} className="text-success flex-shrink-0" />
                    <div>
                      <div className="fw-bold" style={{ fontSize: "0.8rem" }}>Easy Cancel</div>
                      <div className="text-muted" style={{ fontSize: "0.7rem" }}>Instant Refund</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* HERO RIGHT VISUAL */}
            <div className="col-lg-6 text-center position-relative">
              <div
                className="rounded-circle text-white fw-bold d-inline-flex flex-column align-items-center justify-content-center shadow position-absolute"
                style={{
                  width: 92,
                  height: 92,
                  background: "#166534",
                  top: "10%",
                  left: "12%",
                  zIndex: 2,
                }}
              >
                <span style={{ fontSize: "0.7rem" }}>UP TO</span>
                <span className="fs-4" style={{ lineHeight: 1 }}>30%</span>
                <span style={{ fontSize: "0.7rem" }}>OFF</span>
              </div>

              <div className="p-4">
                <img
                  src="https://cdn-icons-png.flaticon.com/512/3081/3081559.png"
                  alt="Grocify Fresh Grocery Basket"
                  className="img-fluid"
                  style={{ maxHeight: "360px", filter: "drop-shadow(0 20px 30px rgba(20, 83, 45, 0.18))" }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SHOP BY CATEGORY */}
      {categories.length > 0 && (
        <section className="py-5 bg-white">
          <div className="container">
            <h4 className="fw-bold text-center text-uppercase mb-4" style={{ letterSpacing: "0.5px" }}>
              SHOP BY CATEGORY
            </h4>

            <div className="row g-3 justify-content-center">
              {categories.map((cat) => (
                <div key={cat.id} className="col-6 col-sm-4 col-md-3 col-lg">
                  <div
                    className="fm-card fm-card-hover p-3 text-center h-100"
                    style={{ cursor: "pointer" }}
                    onClick={() => navigate(`/category/${cat.id}`)}
                  >
                    <div
                      className="rounded-3 overflow-hidden mx-auto mb-2 bg-light d-flex align-items-center justify-content-center"
                      style={{ height: 96 }}
                    >
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-100 h-100"
                        style={{ objectFit: "cover" }}
                      />
                    </div>
                    <h6 className="fw-bold mb-0 small">{cat.name}</h6>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. SPLIT PROMO BANNER ROW */}
      <section className="py-4 bg-white">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-8">
              <div className="grocify-promo-dark p-4 p-md-5 h-100 d-flex align-items-center justify-content-between position-relative overflow-hidden">
                <div style={{ maxWidth: "420px", zIndex: 2 }}>
                  <span className="text-uppercase small fw-bold text-warning">
                    LIMITED TIME OFFER
                  </span>
                  <h2 className="fw-bold mt-1 mb-2">
                    Weekend <span className="text-warning">Super Saver</span>
                  </h2>
                  <p className="small text-light opacity-75 mb-3">
                    Enjoy up to 30% off on handpicked farm-fresh fruits, veggies, and pantry staples.
                  </p>
                  <Link
                    to="/dashboard"
                    className="btn btn-sm fw-bold px-4 py-2 text-dark"
                    style={{ background: "#84cc16", borderRadius: "8px" }}
                  >
                    SHOP NOW
                  </Link>
                </div>

                <div
                  className="rounded-circle text-dark fw-bold d-none d-md-flex flex-column align-items-center justify-content-center shadow"
                  style={{ width: 96, height: 96, background: "#facc15", flexShrink: 0 }}
                >
                  <span style={{ fontSize: "0.68rem" }}>UP TO</span>
                  <span className="fs-4" style={{ lineHeight: 1 }}>30%</span>
                  <span style={{ fontSize: "0.68rem" }}>OFF</span>
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div
                className="fm-card p-4 h-100 d-flex flex-column justify-content-between"
                style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}
              >
                <div>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h4 className="fw-bold mb-0">
                      Get Delivery in <span style={{ color: "#166534" }}>15 Minutes!</span>
                    </h4>
                    <Clock size={34} className="text-success flex-shrink-0" />
                  </div>
                  <p className="text-muted small mb-3">
                    Lightning-fast doorstep delivery from 6 AM to 11 PM daily.
                  </p>
                </div>
                <div>
                  <Link
                    to="/dashboard"
                    className="btn btn-sm text-white fw-bold px-4 py-2"
                    style={{ background: "#14532d", borderRadius: "8px" }}
                  >
                    ORDER NOW
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. DEAL OF THE DAY */}
      {deals.length > 0 && (
        <section id="deals" className="py-5" style={{ background: "#f8fafc" }}>
          <div className="container">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 className="fw-bold text-uppercase mb-0">DEAL OF THE DAY</h4>
              <Link to="/dashboard" className="text-success fw-semibold small d-inline-flex align-items-center gap-1">
                <span>View All Deals</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="row g-3">
              {deals.map((product, idx) => {
                const disc = DISCOUNTS[idx % DISCOUNTS.length];
                const mrp = Math.round(product.price / (1 - disc / 100));
                return (
                  <div key={product.id} className="col-6 col-md-4 col-lg-2">
                    <div
                      className="fm-card fm-card-hover h-100 d-flex flex-column overflow-hidden position-relative bg-white"
                      style={{ cursor: "pointer" }}
                      onClick={() => navigate(`/product/${product.id}`)}
                    >
                      <span className="grocify-discount-badge">
                        {disc}%<br />OFF
                      </span>

                      <div className="p-3 text-center" style={{ height: "150px" }}>
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-100 w-100"
                          style={{ objectFit: "contain" }}
                        />
                      </div>

                      <div className="p-3 pt-0 d-flex flex-column flex-grow-1">
                        <h6 className="fw-bold mb-0 small text-truncate">{product.name}</h6>
                        <span className="text-muted mb-2" style={{ fontSize: "0.75rem" }}>
                          1 {product.unit_name}
                        </span>

                        <div className="d-flex align-items-baseline gap-2 mb-3">
                          <span className="fw-bold text-dark">₹{product.price}</span>
                          <span className="text-muted text-decoration-line-through small">
                            ₹{mrp}
                          </span>
                        </div>

                        <button
                          type="button"
                          className="btn btn-sm btn-outline-success w-100 mt-auto fw-bold d-inline-flex align-items-center justify-content-center gap-1"
                          onClick={(e) => handleAddToCart(e, product.id, product.name)}
                        >
                          <span>ADD TO CART</span>
                          <ShoppingCart size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. WHY CHOOSE GROCIFY */}
      <section className="py-5 bg-white border-top">
        <div className="container">
          <h4 className="fw-bold text-center text-uppercase mb-4">WHY CHOOSE GROCIFY?</h4>
          <div className="row g-3">
            {[
              { icon: Leaf, title: "Best Quality", desc: "Handpicked fresh fruits, veggies & daily groceries." },
              { icon: BadgePercent, title: "Affordable Prices", desc: "Daily deals & transparent pricing on all items." },
              { icon: Truck, title: "Fast Delivery", desc: "15-minute doorstep delivery from 6 AM to 11 PM." },
              { icon: Lock, title: "100% Secure", desc: "Protected accounts & safe, reliable checkout." },
              { icon: CheckCircle2, title: "Easy Returns", desc: "Instant order cancellation while Pending." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="col-6 col-md-4 col-lg">
                  <div className="fm-card p-3 h-100 d-flex align-items-start gap-2">
                    <div
                      className="rounded-circle bg-success bg-opacity-10 text-success d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: 38, height: 38 }}
                    >
                      <Icon size={18} />
                    </div>
                    <div>
                      <div className="fw-bold small">{item.title}</div>
                      <div className="text-muted" style={{ fontSize: "0.75rem" }}>{item.desc}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. REVIEWS + TRUST + NEWSLETTER */}
      <section className="py-5 border-top" style={{ background: "#f8fafc" }}>
        <div className="container">
          <div className="row g-4">
            <div className="col-md-4">
              <div className="fm-card p-4 h-100 bg-white">
                <h6 className="fw-bold text-uppercase small mb-2">WHAT OUR CUSTOMERS SAY</h6>
                <div className="text-warning mb-2 d-flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} fill="#f59e0b" />
                  ))}
                </div>
                <p className="small text-muted mb-2">
                  &ldquo;Grocify makes daily grocery shopping effortless! Fresh veggies and super fast 15-minute delivery every time.&rdquo;
                </p>
                <div className="fw-bold small text-dark">— Priya S., Pune</div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="fm-card p-4 h-100 bg-white d-flex flex-column justify-content-center text-center">
                <h6 className="fw-bold text-uppercase small mb-2">TRUSTED BY 50,000+ HAPPY CUSTOMERS</h6>
                <div className="fs-3 fw-bold text-success mb-1">4.9 / 5.0</div>
                <div className="text-warning mb-2 d-flex justify-content-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} fill="#f59e0b" />
                  ))}
                </div>
                <span className="text-muted small">Verified Grocery Delivery Rating</span>
              </div>
            </div>

            <div className="col-md-4">
              <div className="fm-card p-4 h-100 bg-white d-flex flex-column justify-content-center">
                <h6 className="fw-bold text-uppercase small mb-1">GET EXCLUSIVE OFFERS</h6>
                <p className="text-muted small mb-3">
                  Subscribe to get weekly fresh grocery deals &amp; updates.
                </p>
                <form onSubmit={handleNewsletter} className="input-group">
                  <input
                    type="email"
                    className="form-control form-control-sm"
                    placeholder="Enter your email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn btn-sm text-white fw-bold px-3"
                    style={{ background: "#14532d" }}
                  >
                    SUBSCRIBE
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default Index;
