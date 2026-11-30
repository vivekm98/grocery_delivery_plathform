import React, { useContext, useEffect, useRef, useState } from "react";
import axiosInstance from "./axiosInstance";
import { useNavigate } from "react-router-dom";
import { Search, Plus, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import Footer from "./Footer";
import { useToast } from "./ToastContext";
import { AuthContext } from "./AuthProvider";
import { useCart } from "./CartContext";

const Dashboard = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [posters, setPosters] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(false);

  const navigate = useNavigate();
  const productsSectionRef = useRef(null);
  const { showToast } = useToast();
  const { isLoggedIn } = useContext(AuthContext);
  const { refreshCartCount } = useCart();

  // Fetch categories and posters once
  useEffect(() => {
    Promise.all([
      axiosInstance.get("/categories/"),
      axiosInstance.get("/posters/"),
    ])
      .then(([catRes, posterRes]) => {
        setCategories(catRes.data || []);
        setPosters(posterRes.data || []);
      })
      .catch(() => {
        showToast("Failed to load categories.", "error");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [showToast]);

  // Fetch paginated products whenever page, category, or search changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setProductsLoading(true);
      const params = new URLSearchParams({ page: String(page) });
      if (selectedCategoryId !== "all") {
        params.append("category", String(selectedCategoryId));
      }
      if (search.trim()) {
        params.append("search", search.trim());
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
  }, [page, selectedCategoryId, search, showToast]);

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleCategoryChange = (catId) => {
    setSelectedCategoryId(catId);
    setPage(1);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (filteredCategories.length > 0 && products.length === 0) {
      navigate(`/category/${filteredCategories[0].id}`);
    }
  };

  const handleAddToCart = async (e, productId, productName) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      showToast("Please sign in to add items to your cart.", "error");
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
    } catch {
      showToast("Please sign in to continue.", "error");
      navigate("/login");
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / 8));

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
      <div className="container py-4">
        {/* TOP SEARCH + WELCOME BAR */}
        <div className="row align-items-center g-3 mb-4">
          <div className="col-lg-6">
            <div className="fm-pill-badge mb-2">
              <Sparkles size={14} />
              <span>FreshMart Storefront</span>
            </div>
            <h2 className="fw-bold mb-0">What are you craving today?</h2>
          </div>

          <div className="col-lg-6">
            <form onSubmit={handleSearchSubmit} className="fm-search-wrap d-flex align-items-center gap-2">
              <Search size={18} className="text-muted flex-shrink-0" />
              <input
                type="text"
                placeholder="Search categories or fresh products..."
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
              />
              <button type="submit" className="btn btn-fm-primary rounded-pill px-4 py-2">
                Search
              </button>
            </form>
          </div>
        </div>

        {/* HERO POSTER CAROUSEL */}
        {posters.length > 0 && (
          <div
            id="heroCarousel"
            className="carousel slide mb-5 rounded-4 overflow-hidden shadow-sm"
            data-bs-ride="carousel"
            data-bs-interval="3500"
          >
            <div className="carousel-indicators">
              {posters.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  data-bs-target="#heroCarousel"
                  data-bs-slide-to={index}
                  className={index === 0 ? "active" : ""}
                />
              ))}
            </div>
            <div className="carousel-inner">
              {posters.map((poster, index) => (
                <div key={poster.id} className={`carousel-item ${index === 0 ? "active" : ""}`}>
                  <img
                    src={poster.image}
                    alt="Promotional banner"
                    className="d-block w-100"
                    style={{ maxHeight: "340px", objectFit: "cover" }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CATEGORIES */}
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="fw-bold mb-0">Shop by Category</h4>
            <span className="text-muted small">{filteredCategories.length} categories</span>
          </div>

          {filteredCategories.length === 0 ? (
            <div className="fm-card p-4 text-center text-muted">
              No categories available yet.
            </div>
          ) : (
            <div className="row g-3">
              {filteredCategories.map((cat) => (
                <div key={cat.id} className="col-6 col-sm-4 col-md-3 col-lg-2">
                  <div
                    className="fm-card fm-card-hover p-3 text-center h-100"
                    style={{ cursor: "pointer" }}
                    onClick={() => navigate(`/category/${cat.id}`)}
                  >
                    <div
                      className="rounded-circle overflow-hidden mx-auto mb-2 bg-light d-flex align-items-center justify-content-center"
                      style={{ width: 84, height: 84 }}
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

        {/* PRODUCTS + FILTER PILLS */}
        <section ref={productsSectionRef} className="mb-4" style={{ scrollMarginTop: "80px" }}>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div className="d-flex align-items-center gap-2">
              <h4 className="fw-bold mb-0">Fresh Groceries</h4>
              <span className="badge bg-light text-muted border rounded-pill">
                {totalCount} items
              </span>
            </div>
            <div className="d-flex flex-wrap gap-2">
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
              <div className="spinner-border text-success spinner-border-sm"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="fm-card p-5 text-center text-muted">
              No products found matching your filter.
            </div>
          ) : (
            <>
              <div className={`row g-3 ${productsLoading ? "opacity-50" : ""}`} style={{ transition: "opacity 0.2s" }}>
                {products.map((product) => (
                  <div key={product.id} className="col-6 col-md-4 col-lg-3">
                    <div
                      className="fm-card fm-card-hover h-100 d-flex flex-column overflow-hidden"
                      style={{ cursor: "pointer" }}
                      onClick={() => navigate(`/product/${product.id}`)}
                    >
                      <div className="bg-light position-relative p-3 text-center" style={{ height: "190px" }}>
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-100 w-100"
                            style={{ objectFit: "contain" }}
                          />
                        ) : (
                          <div className="h-100 d-flex align-items-center justify-content-center text-muted small">
                            No Image
                          </div>
                        )}
                        {product.stock === 0 ? (
                          <span className="badge bg-danger position-absolute top-0 end-0 m-2 rounded-pill">
                            Out of Stock
                          </span>
                        ) : product.stock <= 5 ? (
                          <span className="badge bg-warning text-dark position-absolute top-0 end-0 m-2 rounded-pill">
                            Only {product.stock} left
                          </span>
                        ) : null}
                      </div>

                      <div className="p-3 d-flex flex-column flex-grow-1">
                        <span className="text-muted small mb-1">{product.category_name}</span>
                        <h6 className="fw-bold text-dark mb-2 text-truncate">{product.name}</h6>

                        <div className="mt-auto d-flex justify-content-between align-items-center pt-2">
                          <div>
                            <span className="fw-bold fs-5 text-success">₹{product.price}</span>
                            <span className="text-muted small"> / {product.unit_name}</span>
                          </div>
                          <button
                            className="btn btn-fm-primary btn-sm px-3 py-2 d-flex align-items-center gap-1"
                            disabled={product.stock === 0}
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

              {/* PAGINATION CONTROLS */}
              {(hasPrev || hasNext) && (
                <div className="d-flex justify-content-center align-items-center gap-3 mt-4 pt-2">
                  <button
                    className="btn btn-light border rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1 fw-semibold"
                    disabled={productsLoading || !hasPrev || page <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      productsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                  >
                    <ChevronLeft size={16} />
                    <span>Previous</span>
                  </button>

                  <span className="small fw-semibold text-muted">
                    Page {page} of {totalPages}
                  </span>

                  <button
                    className="btn btn-light border rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1 fw-semibold"
                    disabled={productsLoading || !hasNext || page >= totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      productsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                  >
                    <span>Next</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <Footer />
    </>
  );
};

export default Dashboard;
