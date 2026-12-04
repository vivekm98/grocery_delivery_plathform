import React, { useContext, useEffect, useRef, useState } from "react";
import axiosInstance from "./axiosInstance";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  BadgePercent,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Leaf,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import Footer from "./Footer";
import ProductCard from "./ProductCard";
import ProductQuickViewModal from "./ProductQuickViewModal";
import RevealOnScroll from "./RevealOnScroll";
import { useToast } from "./ToastContext";
import { AuthContext } from "./AuthProvider";
import { useCart } from "./CartContext";

const Dashboard = () => {
  const [searchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [posters, setPosters] = useState([]);
  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [sortBy, setSortBy] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [activePosterIdx, setActivePosterIdx] = useState(0);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const navigate = useNavigate();
  const productsSectionRef = useRef(null);
  const { showToast } = useToast();
  const { isLoggedIn } = useContext(AuthContext);
  const { refreshCartCount } = useCart();

  // Auto-advance hero poster carousel when multiple posters exist
  useEffect(() => {
    if (posters.length <= 1) return;
    const interval = setInterval(() => {
      setActivePosterIdx((prev) => (prev + 1) % posters.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [posters.length]);

  // Sync search state if URL ?search= changes (e.g. from Header search bar)
  useEffect(() => {
    const q = searchParams.get("search") || "";
    setSearch(q);
    setPage(1);
  }, [searchParams]);

  // Fetch categories and posters once
  useEffect(() => {
    Promise.all([
      axiosInstance.get("/categories/"),
      axiosInstance.get("/posters/"),
    ])
      .then(([catRes, posterRes]) => {
        setCategories(Array.isArray(catRes.data) ? catRes.data : []);
        setPosters(Array.isArray(posterRes.data) ? posterRes.data : []);
      })
      .catch(() => {
        showToast("Failed to load categories.", "error");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [showToast]);

  // Fetch paginated products whenever page, category, search, or sort changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setProductsLoading(true);
      const params = new URLSearchParams({ page: String(page), page_size: "16" });
      if (selectedCategoryId !== "all") {
        params.append("category", String(selectedCategoryId));
      }
      if (search.trim()) {
        params.append("search", search.trim());
      }
      if (sortBy) {
        params.append("ordering", sortBy);
      }

      axiosInstance
        .get(`/products/?${params.toString()}`)
        .then((prodRes) => {
          const data = prodRes.data;
          if (Array.isArray(data)) {
            setProducts(data);
            setTotalCount(data.length);
            setHasNext(false);
            setHasPrev(false);
          } else {
            setProducts(data.results || []);
            setTotalCount(data.count || 0);
            setHasNext(Boolean(data.next));
            setHasPrev(Boolean(data.previous));
          }
        })
        .catch((err) => {
          if (err.response?.status === 404 && page > 1) {
            setPage(1);
            return;
          }
          showToast("Failed to load products.", "error");
        })
        .finally(() => {
          setProductsLoading(false);
        });
    }, 200);

    return () => clearTimeout(timer);
  }, [page, selectedCategoryId, search, sortBy, showToast]);

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleCategoryChange = (catId) => {
    setSelectedCategoryId(catId);
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    productsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleAddToCart = async (e, productId, productName) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    try {
      await axiosInstance.post("/cart/add/", {
        product_id: productId,
        quantity: 1,
      });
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

  const scrollToCatalog = () => {
    productsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / 16));
  const isFiltering = Boolean(search.trim()) || selectedCategoryId !== "all";

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success" role="status"></div>
        <p className="text-muted mt-3 fw-medium">Loading fresh groceries...</p>
      </div>
    );
  }

  return (
    <>
      {/* 1. FRESHMART-STYLE HERO SECTION (hidden while actively searching so results stay front-and-center) */}
      {!isFiltering && (
        <section className="fm-hero py-5">
          <div className="container py-lg-2">
            <div className="row align-items-center g-4">
              <div className="col-lg-6">
                <div className="fm-pill-badge mb-3">
                  <Truck size={14} />
                  <span>15-Min Express Delivery • Pan-India</span>
                </div>
                <h1
                  className="fw-bold mb-3"
                  style={{
                    fontSize: "clamp(1.95rem, 4.5vw, 3.25rem)",
                    letterSpacing: "-1.2px",
                    lineHeight: 1.08,
                  }}
                >
                  Fresh Groceries,
                  <span className="d-block" style={{ color: "#166534" }}>
                    Better Living
                  </span>
                </h1>
                <p className="lead text-muted mb-4" style={{ fontSize: "1.06rem", maxWidth: "490px" }}>
                  Get the freshest fruits, organic vegetables, dairy, and daily essentials delivered straight to your doorstep.
                </p>

                <div className="d-flex flex-wrap gap-2 gap-sm-3 mb-2">
                  <button
                    type="button"
                    onClick={scrollToCatalog}
                    className="btn text-white btn-lg d-inline-flex align-items-center gap-2 px-4 fw-semibold"
                    style={{ background: "#14532d", borderRadius: "10px", fontSize: "0.95rem" }}
                  >
                    <span>SHOP NOW</span>
                    <ArrowRight size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={scrollToCatalog}
                    className="btn btn-outline-dark btn-lg px-4 fw-semibold"
                    style={{ borderRadius: "10px", fontSize: "0.95rem" }}
                  >
                    EXPLORE DEALS
                  </button>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent("grocify:open-chat"))}
                    className="btn bg-white border border-success border-opacity-50 text-success btn-lg px-3 fw-semibold d-inline-flex align-items-center gap-2 shadow-sm"
                    style={{ borderRadius: "10px", fontSize: "0.95rem" }}
                  >
                    <Sparkles size={16} />
                    <span>Ask Kitchen Assistant</span>
                  </button>
                </div>

                <p className="text-muted small mb-4">
                  💡 <strong>Tip:</strong> Ask our Kitchen Assistant for any recipe, check prices, or add ingredients to cart in 1 click.
                </p>

                {/* 4 TRUST BADGES */}
                <div className="row g-2 pt-2">
                  <div className="col-6 col-sm-3">
                    <div className="d-flex align-items-center gap-2 bg-white bg-opacity-75 border rounded-3 p-2 h-100">
                      <Leaf size={18} className="text-success flex-shrink-0" />
                      <div>
                        <div className="fw-bold" style={{ fontSize: "0.78rem" }}>Farm Fresh</div>
                        <div className="text-muted" style={{ fontSize: "0.68rem" }}>Quality Produce</div>
                      </div>
                    </div>
                  </div>
                  <div className="col-6 col-sm-3">
                    <div className="d-flex align-items-center gap-2 bg-white bg-opacity-75 border rounded-3 p-2 h-100">
                      <Truck size={18} className="text-success flex-shrink-0" />
                      <div>
                        <div className="fw-bold" style={{ fontSize: "0.78rem" }}>Free Delivery</div>
                        <div className="text-muted" style={{ fontSize: "0.68rem" }}>All over India</div>
                      </div>
                    </div>
                  </div>
                  <div className="col-6 col-sm-3">
                    <div className="d-flex align-items-center gap-2 bg-white bg-opacity-75 border rounded-3 p-2 h-100">
                      <ShieldCheck size={18} className="text-success flex-shrink-0" />
                      <div>
                        <div className="fw-bold" style={{ fontSize: "0.78rem" }}>Secure Order</div>
                        <div className="text-muted" style={{ fontSize: "0.68rem" }}>100% Protected</div>
                      </div>
                    </div>
                  </div>
                  <div className="col-6 col-sm-3">
                    <div className="d-flex align-items-center gap-2 bg-white bg-opacity-75 border rounded-3 p-2 h-100">
                      <RotateCcw size={18} className="text-success flex-shrink-0" />
                      <div>
                        <div className="fw-bold" style={{ fontSize: "0.78rem" }}>Easy Cancel</div>
                        <div className="text-muted" style={{ fontSize: "0.68rem" }}>Instant Refund</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* HERO RIGHT POSTER CAROUSEL */}
              <div className="col-lg-6 text-center position-relative">
                <div
                  className="rounded-circle text-white fw-bold d-none d-sm-inline-flex flex-column align-items-center justify-content-center shadow position-absolute"
                  style={{
                    width: 76,
                    height: 76,
                    background: "#166534",
                    top: "-10px",
                    right: "6px",
                    zIndex: 3,
                  }}
                >
                  <span style={{ fontSize: "0.65rem" }}>UP TO</span>
                  <span className="fs-4" style={{ lineHeight: 1 }}>30%</span>
                  <span style={{ fontSize: "0.65rem" }}>OFF</span>
                </div>

                <div className="fm-card p-3 bg-white shadow-sm overflow-hidden position-relative" style={{ borderRadius: "24px" }}>
                  <div className="overflow-hidden rounded-4">
                    {posters.length > 0 ? (
                      <div
                        className="d-flex"
                        style={{
                          transform: `translateX(-${activePosterIdx * 100}%)`,
                          transition: "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
                        }}
                      >
                        {posters.map((p, idx) => (
                          <div key={p.id || idx} className="w-100 flex-shrink-0">
                            <img
                              src={p.image}
                              alt={`Grocify Banner ${idx + 1}`}
                              className="img-fluid w-100 rounded-4"
                              style={{ aspectRatio: "16 / 9", objectFit: "cover" }}
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <img
                        src="https://cdn-icons-png.flaticon.com/512/3081/3081559.png"
                        alt="Fresh Farm Groceries"
                        className="img-fluid w-100 rounded-4"
                        style={{ aspectRatio: "16 / 9", objectFit: "contain" }}
                      />
                    )}
                  </div>

                  {posters.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous banner"
                        className="btn btn-light btn-sm rounded-circle shadow position-absolute top-50 start-0 translate-middle-y ms-2 p-1 d-inline-flex align-items-center justify-content-center"
                        style={{
                          width: 32,
                          height: 32,
                          background: "rgba(255, 255, 255, 0.85)",
                          backdropFilter: "blur(4px)",
                        }}
                        onClick={() =>
                          setActivePosterIdx((prev) => (prev - 1 + posters.length) % posters.length)
                        }
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        type="button"
                        aria-label="Next banner"
                        className="btn btn-light btn-sm rounded-circle shadow position-absolute top-50 end-0 translate-middle-y me-2 p-1 d-inline-flex align-items-center justify-content-center"
                        style={{
                          width: 32,
                          height: 32,
                          background: "rgba(255, 255, 255, 0.85)",
                          backdropFilter: "blur(4px)",
                        }}
                        onClick={() =>
                          setActivePosterIdx((prev) => (prev + 1) % posters.length)
                        }
                      >
                        <ChevronRight size={16} />
                      </button>

                      <div className="d-flex justify-content-center gap-2 mt-2">
                        {posters.map((p, idx) => (
                          <button
                            key={p.id || idx}
                            type="button"
                            aria-label={`Slide ${idx + 1}`}
                            onClick={() => setActivePosterIdx(idx)}
                            className="border-0 rounded-pill p-0"
                            style={{
                              width: idx === activePosterIdx ? "22px" : "8px",
                              height: "8px",
                              background: idx === activePosterIdx ? "#166534" : "#cbd5e1",
                              transition: "all 0.25s ease",
                            }}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="container py-4">
        {/* 2. SHOP BY CATEGORY */}
        <RevealOnScroll>
          <section className="mb-5">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="fw-bold text-uppercase mb-0">Shop by Category</h4>
              <span className="text-muted small">{filteredCategories.length} categories</span>
            </div>

            {filteredCategories.length === 0 ? (
              <div className="fm-card p-4 text-center text-muted">
                No categories available yet.
              </div>
            ) : (
              <div className="row g-3 justify-content-center">
                {filteredCategories.map((cat) => (
                  <div key={cat.id} className="col-6 col-sm-4 col-md-3 col-lg">
                    <div
                      className="fm-card fm-card-hover p-3 text-center h-100 bg-white"
                      style={{ cursor: "pointer" }}
                      onClick={() => navigate(`/category/${cat.id}`)}
                    >
                      <div
                        className="rounded-3 overflow-hidden mx-auto mb-2 bg-light d-flex align-items-center justify-content-center"
                        style={{ height: 92 }}
                      >
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="w-100 h-100"
                          style={{ objectFit: "cover" }}
                        />
                      </div>
                      <h6 className="fw-bold mb-0 small text-truncate">{cat.name}</h6>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </RevealOnScroll>

        {/* 3. SPLIT PROMO POSTER ROW (LIKE REFERENCE DESIGN) */}
        {!isFiltering && (
          <RevealOnScroll delay={60}>
            <section className="mb-5">
              <div className="row g-4">
                <div className="col-lg-8">
                  <div className="grocify-promo-dark p-4 p-md-5 h-100 d-flex align-items-center justify-content-between position-relative overflow-hidden">
                    <div style={{ maxWidth: "430px", zIndex: 2 }}>
                      <span className="text-uppercase small fw-bold text-warning">
                        LIMITED TIME OFFER
                      </span>
                      <h2 className="fw-bold mt-1 mb-2">
                        Weekend <span className="text-warning">Super Saver</span>
                      </h2>
                      <p className="small text-light opacity-75 mb-3">
                        Enjoy up to 30% off on selected fresh fruits, vegetables, and daily pantry staples.
                      </p>
                      <button
                        type="button"
                        onClick={scrollToCatalog}
                        className="btn btn-sm fw-bold px-4 py-2 text-dark"
                        style={{ background: "#84cc16", borderRadius: "8px" }}
                      >
                        SHOP NOW
                      </button>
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
                        Fast doorstep delivery from 6:00 AM to 11:00 PM daily.
                      </p>
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={scrollToCatalog}
                        className="btn btn-sm text-white fw-bold px-4 py-2"
                        style={{ background: "#14532d", borderRadius: "8px" }}
                      >
                        ORDER NOW
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </RevealOnScroll>
        )}

        {/* 4. FULL PAGINATED CATALOG + SORT + FILTER PILLS */}
        <RevealOnScroll delay={80}>
          <section ref={productsSectionRef} className="mb-5" style={{ scrollMarginTop: "120px" }}>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div className="d-flex align-items-center gap-2">
                <h4 className="fw-bold text-uppercase mb-0">Fresh Groceries &amp; Deals</h4>
                <span className="badge bg-light text-muted border rounded-pill">
                  {totalCount} items
                </span>
              </div>
              <div className="d-flex flex-wrap align-items-center gap-2">
                <select
                  className="form-select form-select-sm rounded-pill px-3 fw-semibold"
                  style={{ width: "auto" }}
                  aria-label="Sort groceries"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">Sort: Featured</option>
                  <option value="price">Price: Low to High</option>
                  <option value="-price">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
                <button
                  className={`btn btn-sm rounded-pill px-3 fw-semibold ${selectedCategoryId === "all" ? "btn-success" : "btn-light border"
                    }`}
                  onClick={() => handleCategoryChange("all")}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    className={`btn btn-sm rounded-pill px-3 fw-semibold ${selectedCategoryId === cat.id ? "btn-success" : "btn-light border"
                      }`}
                    onClick={() => handleCategoryChange(cat.id)}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {productsLoading && products.length === 0 ? (
              <div className="text-center py-5">
                <div className="spinner-border text-success" role="status"></div>
              </div>
            ) : products.length === 0 ? (
              <div className="fm-card p-5 text-center text-muted">
                No products found matching your filter.
              </div>
            ) : (
              <>
                <div className="row g-4" style={{ opacity: productsLoading ? 0.6 : 1, transition: "opacity 0.15s" }}>
                  {products.map((product) => (
                    <div key={product.id} className="col-6 col-md-4 col-lg-3">
                      <ProductCard
                        product={product}
                        onAddToCart={handleAddToCart}
                        onQuickView={setQuickViewProduct}
                      />
                    </div>
                  ))}
                </div>

                {/* PAGINATION CONTROLS */}
                {totalPages > 1 && (
                  <div className="d-flex justify-content-center align-items-center gap-2 mt-5">
                    <button
                      className="btn btn-light border rounded-pill px-3 d-inline-flex align-items-center gap-1 fw-semibold"
                      disabled={!hasPrev || productsLoading}
                      onClick={() => handlePageChange(page - 1)}
                    >
                      <ChevronLeft size={16} />
                      <span>Prev</span>
                    </button>

                    <span className="px-3 small fw-semibold text-muted">
                      Page {page} of {totalPages}
                    </span>

                    <button
                      className="btn btn-light border rounded-pill px-3 d-inline-flex align-items-center gap-1 fw-semibold"
                      disabled={!hasNext || productsLoading}
                      onClick={() => handlePageChange(page + 1)}
                    >
                      <span>Next</span>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </RevealOnScroll>

        {/* 5. WHY CHOOSE GROCIFY? */}
        <RevealOnScroll delay={80}>
          <section className="py-4 border-top">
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
                    <div className="fm-card p-3 h-100 d-flex align-items-start gap-2 bg-white">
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
          </section>
        </RevealOnScroll>

        {/* 6. REVIEWS + TRUST + NEWSLETTER */}
        <RevealOnScroll delay={100}>
          <section className="py-4">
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
          </section>
        </RevealOnScroll>
      </div>

      <Footer />

      {quickViewProduct && (
        <ProductQuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </>
  );
};

export default Dashboard;
