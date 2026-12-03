import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  Leaf,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import axiosInstance from "./axiosInstance";
import Footer from "./Footer";
import { useToast } from "./ToastContext";
import { AuthContext } from "./AuthProvider";
import { useCart } from "./CartContext";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { isLoggedIn } = useContext(AuthContext);
  const { refreshCartCount } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setLoading(true);
    const fetchProduct = async () => {
      try {
        const [res, revRes] = await Promise.all([
          axiosInstance.get(`/products/${id}/`),
          axiosInstance.get(`/products/${id}/reviews/`).catch(() => ({ data: [] })),
        ]);
        const current = res.data;
        setProduct(current);
        setReviews(Array.isArray(revRes.data) ? revRes.data : revRes.data?.results || []);
        setQuantity(1);

        const [catRes, allRes] = await Promise.all([
          current.category
            ? axiosInstance.get(`/products/?category=${current.category}`)
            : Promise.resolve({ data: [] }),
          axiosInstance.get("/products/?page=1"),
        ]);

        const catItems = Array.isArray(catRes.data) ? catRes.data : catRes.data?.results || [];
        const allItems = Array.isArray(allRes.data) ? allRes.data : allRes.data?.results || [];
        const seen = new Set([current.id]);
        const merged = [];

        for (const item of [...catItems, ...allItems]) {
          if (!seen.has(item.id)) {
            seen.add(item.id);
            merged.push(item);
          }
          if (merged.length >= 12) break;
        }
        setRelatedProducts(merged);
      } catch (err) {
        console.error("Product fetch error", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleQuantityChange = (value) => {
    if (value < 1 || (product && value > product.stock)) return;
    setQuantity(value);
  };

  const addToCart = async (goToCart = false) => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    if (quantity > product.stock) {
      showToast("Quantity exceeds available stock.", "error");
      return;
    }

    setAdding(true);
    try {
      await axiosInstance.post("/cart/add/", {
        product_id: product.id,
        quantity,
      });
      await refreshCartCount();
      showToast(`Added ${quantity} x ${product.name} to cart!`);
      if (goToCart) {
        navigate("/cart");
      }
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
      } else {
        showToast(err.response?.data?.error || "Could not add item to cart.", "error");
      }
    } finally {
      setAdding(false);
    }
  };

  const handleQuickAddRelated = async (e, item) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    try {
      await axiosInstance.post("/cart/add/", {
        product_id: item.id,
        quantity: 1,
      });
      await refreshCartCount();
      showToast(`${item.name} added to cart!`);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
      } else {
        showToast(err.response?.data?.error || "Could not add item to cart.", "error");
      }
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    if (reviewComment.trim().length < 3) {
      showToast("Please write a short review (at least 3 characters).", "error");
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await axiosInstance.post(`/products/${id}/reviews/`, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      const saved = res.data;
      setReviews((prev) => {
        const withoutOld = prev.filter((r) => r.user_name !== saved.user_name);
        return [saved, ...withoutOld];
      });
      setReviewComment("");
      const prodRes = await axiosInstance.get(`/products/${id}/`);
      setProduct(prodRes.data);
      showToast("Thank you for your review!");
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
      } else {
        const msg = err.response?.data?.comment?.[0] || "Could not submit review.";
        showToast(msg, "error");
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success"></div>
        <p className="mt-2 text-muted small">Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <>
        <div className="container py-5 text-center">
          <h5 className="fw-bold">Product not found</h5>
          <Link to="/" className="btn btn-fm-primary mt-3 px-4">
            Back to Shop
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  const stockStatus =
    product.stock === 0 ? "Out of Stock" : product.stock <= 5 ? `Only ${product.stock} Left` : "In Stock";

  const stockClass =
    product.stock === 0
      ? "bg-danger bg-opacity-10 text-danger"
      : product.stock <= 5
      ? "bg-warning bg-opacity-25 text-dark"
      : "bg-success bg-opacity-10 text-success";

  const mrp = Math.round(product.price / 0.85);
  const savings = Math.max(1, mrp - product.price);

  return (
    <>
      <section className="fm-hero py-4">
        <div className="container" style={{ maxWidth: "1080px" }}>
          {/* BREADCRUMB + BACK */}
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
            <nav aria-label="breadcrumb" className="small">
              <ol className="breadcrumb mb-0">
                <li className="breadcrumb-item">
                  <Link to="/" className="text-success fw-semibold">
                    Shop
                  </Link>
                </li>
                {product.category && (
                  <li className="breadcrumb-item">
                    <Link to={`/category/${product.category}`} className="text-success fw-semibold">
                      {product.category_name}
                    </Link>
                  </li>
                )}
                <li className="breadcrumb-item active text-muted" aria-current="page">
                  {product.name}
                </li>
              </ol>
            </nav>

            <button
              type="button"
              className="btn btn-light border rounded-pill px-3 py-1 d-inline-flex align-items-center gap-2 small fw-semibold"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={15} />
              <span>Back</span>
            </button>
          </div>

          {/* MAIN PRODUCT CARD */}
          <div className="fm-card p-4 p-lg-5 bg-white">
            <div className="row g-4 g-lg-5 align-items-center">
              {/* LEFT IMAGE SHOWCASE */}
              <div className="col-lg-5">
                <div
                  className="position-relative rounded-4 p-4 text-center border"
                  style={{
                    background: "radial-gradient(circle, #ffffff 35%, #f0fdf4 100%)",
                  }}
                >
                  <span className="grocify-discount-badge">
                    15%<br />OFF
                  </span>
                  <img
                    src={product.image}
                    alt={product.name}
                    className="img-fluid"
                    style={{ maxHeight: "340px", objectFit: "contain" }}
                  />
                  <div className="mt-3">
                    <span className="fm-pill-badge">
                      <Leaf size={13} />
                      <span>100% Farm Fresh Quality</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* RIGHT PRODUCT DETAILS */}
              <div className="col-lg-7">
                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                  {product.category ? (
                    <Link
                      to={`/category/${product.category}`}
                      className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2 fw-semibold"
                    >
                      {product.category_name}
                    </Link>
                  ) : (
                    <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2 fw-semibold">
                      {product.category_name}
                    </span>
                  )}
                  <span className={`badge rounded-pill px-3 py-2 fw-semibold ${stockClass}`}>
                    {stockStatus}
                  </span>
                  <span className="badge bg-light text-dark border rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1">
                    <Star size={13} fill="#f59e0b" className="text-warning" />
                    <span>
                      {product.review_count > 0
                        ? `${product.avg_rating} (${product.review_count} ${product.review_count === 1 ? "review" : "reviews"})`
                        : "No reviews yet"}
                    </span>
                  </span>
                </div>

                <h2 className="fw-bold mb-2">{product.name}</h2>

                <div className="d-flex flex-wrap align-items-baseline gap-3 mb-3 pb-3 border-bottom">
                  <h2 className="fw-bold text-success mb-0">
                    ₹{product.price}
                    <span className="fs-6 text-muted fw-normal"> / {product.unit_name}</span>
                  </h2>
                  <span className="text-muted text-decoration-line-through fs-6">₹{mrp}</span>
                  <span className="badge bg-success text-white rounded-pill px-2 py-1 small">
                    You Save ₹{savings}
                  </span>
                </div>

                <p className="text-muted mb-4" style={{ lineHeight: 1.65 }}>
                  {product.description || "Freshly sourced quality grocery item delivered straight to your doorstep."}
                </p>

                {/* HIGHLIGHTS STRIP */}
                <div className="row g-2 mb-4">
                  <div className="col-4">
                    <div className="p-2 rounded-3 bg-light border text-center h-100">
                      <Clock size={16} className="text-success mb-1" />
                      <div className="fw-bold" style={{ fontSize: "0.75rem" }}>15-Min</div>
                      <div className="text-muted" style={{ fontSize: "0.68rem" }}>Express Delivery</div>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-2 rounded-3 bg-light border text-center h-100">
                      <Truck size={16} className="text-success mb-1" />
                      <div className="fw-bold" style={{ fontSize: "0.75rem" }}>Free</div>
                      <div className="text-muted" style={{ fontSize: "0.68rem" }}>Doorstep Delivery</div>
                    </div>
                  </div>
                  <div className="col-4">
                    <div className="p-2 rounded-3 bg-light border text-center h-100">
                      <RotateCcw size={16} className="text-success mb-1" />
                      <div className="fw-bold" style={{ fontSize: "0.75rem" }}>Easy Cancel</div>
                      <div className="text-muted" style={{ fontSize: "0.68rem" }}>While Pending</div>
                    </div>
                  </div>
                </div>

                {/* QUANTITY + ADD TO CART + BUY NOW */}
                <div className="d-flex flex-wrap align-items-center gap-3">
                  <div className="d-inline-flex align-items-center border rounded-pill px-2 py-1 bg-light">
                    <button
                      type="button"
                      className="btn btn-sm rounded-circle"
                      onClick={() => handleQuantityChange(quantity - 1)}
                      disabled={quantity <= 1}
                    >
                      <Minus size={16} />
                    </button>
                    <span className="px-3 fw-bold">
                      {quantity}{" "}
                      <span className="text-muted fw-normal small">{product.unit_name}</span>
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm rounded-circle"
                      onClick={() => handleQuantityChange(quantity + 1)}
                      disabled={quantity >= product.stock}
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn btn-fm-primary px-4 py-2 d-inline-flex align-items-center gap-2"
                    disabled={product.stock === 0 || adding}
                    onClick={() => addToCart(false)}
                  >
                    <ShoppingCart size={18} />
                    <span>Add to Cart — ₹{(product.price * quantity).toFixed(2)}</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-fm-outline px-4 py-2 d-inline-flex align-items-center gap-2"
                    disabled={product.stock === 0 || adding}
                    onClick={() => addToCart(true)}
                  >
                    <Zap size={17} />
                    <span>Buy Now</span>
                  </button>
                </div>

                <div className="mt-3 small text-muted d-inline-flex align-items-center gap-2">
                  <ShieldCheck size={15} className="text-success" />
                  <span>Available stock: {product.stock} {product.unit_name}</span>
                </div>
              </div>
            </div>
          </div>

          {/* CUSTOMER RATINGS & REVIEWS */}
          <div className="mt-5">
            <div className="row g-4">
              <div className="col-lg-5">
                <div className="fm-card p-4 bg-white h-100">
                  <h5 className="fw-bold mb-1">Rate &amp; Review</h5>
                  <p className="text-muted small mb-3">
                    Share your experience with {product.name}
                  </p>

                  {isLoggedIn ? (
                    <form onSubmit={handleSubmitReview}>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold d-block">Your Rating</label>
                        <div className="d-flex gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              className="btn btn-sm p-1 border-0"
                              onClick={() => setReviewRating(star)}
                              aria-label={`${star} stars`}
                            >
                              <Star
                                size={22}
                                className={star <= reviewRating ? "text-warning" : "text-muted"}
                                fill={star <= reviewRating ? "#f59e0b" : "none"}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="form-label small fw-semibold">Your Review</label>
                        <textarea
                          rows={3}
                          className="form-control"
                          placeholder="How was the freshness and quality?"
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        className="btn btn-fm-primary w-100 py-2 fw-semibold"
                        disabled={submittingReview}
                      >
                        {submittingReview ? "Submitting..." : "Submit Review"}
                      </button>
                    </form>
                  ) : (
                    <div className="p-3 rounded-3 bg-light border text-center">
                      <p className="small text-muted mb-3">
                        Sign in to rate this product and write a review.
                      </p>
                      <Link to="/login" className="btn btn-fm-primary btn-sm px-4">
                        Sign In to Review
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              <div className="col-lg-7">
                <div className="fm-card p-4 bg-white h-100">
                  <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                    <h5 className="fw-bold mb-0">
                      Customer Reviews ({reviews.length})
                    </h5>
                    {product.review_count > 0 && (
                      <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2 fw-bold">
                        {product.avg_rating} ★ Avg
                      </span>
                    )}
                  </div>

                  {reviews.length === 0 ? (
                    <div className="text-center py-4 text-muted small">
                      No reviews yet. Be the first to review {product.name}!
                    </div>
                  ) : (
                    <div className="d-flex flex-column gap-3" style={{ maxHeight: "300px", overflowY: "auto" }}>
                      {reviews.map((rev) => (
                        <div key={rev.id} className="p-3 rounded-3 bg-light border">
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <span className="fw-bold small text-dark">@{rev.user_name}</span>
                            <div className="d-flex align-items-center gap-1">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  size={13}
                                  className={s <= rev.rating ? "text-warning" : "text-muted"}
                                  fill={s <= rev.rating ? "#f59e0b" : "none"}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="small text-muted mb-1">{rev.comment}</p>
                          <span className="text-muted" style={{ fontSize: "0.7rem" }}>
                            {new Date(rev.created_at).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* RELATED PRODUCTS GRID (MULTI-ROW) */}
          {relatedProducts.length > 0 && (
            <div className="mt-5 pb-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <span className="text-success fw-bold small text-uppercase">More Like This</span>
                  <h4 className="fw-bold mb-0">Related Groceries</h4>
                </div>
                <Link to="/" className="text-success fw-semibold small">
                  View All →
                </Link>
              </div>

              <div className="row g-3">
                {relatedProducts.map((item) => (
                  <div key={item.id} className="col-6 col-md-4 col-lg-3">
                    <div
                      className="fm-card fm-card-hover h-100 overflow-hidden d-flex flex-column position-relative bg-white"
                      style={{ cursor: "pointer" }}
                      onClick={() => navigate(`/product/${item.id}`)}
                    >
                      <span className="grocify-discount-badge">15% OFF</span>
                      <div className="bg-light p-3 text-center" style={{ height: "160px" }}>
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-100 w-100"
                          style={{ objectFit: "contain" }}
                        />
                      </div>
                      <div className="p-3 d-flex flex-column flex-grow-1">
                        <span className="text-muted small text-truncate">{item.category_name}</span>
                        <h6 className="fw-bold mb-2 text-truncate">{item.name}</h6>
                        <div className="mt-auto d-flex justify-content-between align-items-center pt-1">
                          <div>
                            <span className="fw-bold text-success">₹{item.price}</span>
                            <span className="text-muted small"> / {item.unit_name}</span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-fm-primary btn-sm px-2 py-1 d-inline-flex align-items-center gap-1"
                            disabled={item.stock === 0}
                            onClick={(e) => handleQuickAddRelated(e, item)}
                          >
                            <Plus size={14} />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </>
  );
};

export default ProductDetail;
