import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Leaf,
  MessageSquare,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  X,
} from "lucide-react";
import axiosInstance from "./axiosInstance";
import { AuthContext } from "./AuthProvider";
import { useCart } from "./CartContext";
import { useToast } from "./ToastContext";

const ProductQuickViewModal = ({ product, onClose }) => {
  const navigate = useNavigate();
  const { isLoggedIn } = useContext(AuthContext);
  const { refreshCartCount } = useCart();
  const { showToast } = useToast();

  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(Number(product?.avg_rating || 0));
  const [reviewCount, setReviewCount] = useState(Number(product?.review_count || 0));
  const [loadingReviews, setLoadingReviews] = useState(true);

  useEffect(() => {
    if (!product?.id) return;
    setQty(1);
    setAvgRating(Number(product.avg_rating || 0));
    setReviewCount(Number(product.review_count || 0));
    setLoadingReviews(true);

    axiosInstance
      .get(`/products/${product.id}/reviews/`)
      .then((res) => {
        setReviews(res.data?.reviews || []);
        if (typeof res.data?.avg_rating === "number") {
          setAvgRating(res.data.avg_rating);
        }
        if (typeof res.data?.review_count === "number") {
          setReviewCount(res.data.review_count);
        }
      })
      .catch(() => {
        setReviews([]);
      })
      .finally(() => setLoadingReviews(false));
  }, [product]);

  if (!product) return null;

  const mrp = Math.round(Number(product.price || 0) * 1.18);

  const handleAddToCart = async () => {
    if (!isLoggedIn) {
      onClose();
      navigate("/login");
      return;
    }
    setAdding(true);
    try {
      await axiosInstance.post("/cart/add/", {
        product_id: product.id,
        quantity: qty,
      });
      await refreshCartCount();
      showToast(`${qty} ${product.unit_name} ${product.name} added to cart!`);
      onClose();
    } catch (err) {
      if (err.response?.status === 401) {
        onClose();
        navigate("/login");
      } else {
        showToast(err.response?.data?.error || "Could not add item to cart.", "error");
      }
    } finally {
      setAdding(false);
    }
  };

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ background: "rgba(15, 23, 42, 0.6)", zIndex: 1080, backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="fm-card bg-white w-100 shadow-lg overflow-hidden position-relative"
        style={{ maxWidth: "780px", maxHeight: "90vh", overflowY: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="btn btn-light border rounded-circle p-2 position-absolute top-0 end-0 m-3"
          style={{ zIndex: 5 }}
          aria-label="Close quick view"
          onClick={onClose}
        >
          <X size={16} />
        </button>

        <div className="row g-0">
          {/* LEFT: PRODUCT IMAGE */}
          <div className="col-md-5 bg-light d-flex flex-column align-items-center justify-content-center p-4 position-relative">
            <span className="badge bg-success rounded-pill px-3 py-1 position-absolute top-0 start-0 m-3 fw-bold">
              15% OFF
            </span>
            <img
              src={product.image}
              alt={product.name}
              className="img-fluid"
              style={{ maxHeight: "230px", objectFit: "contain" }}
            />
            <span className="badge bg-white text-success border rounded-pill px-3 py-2 mt-3 d-inline-flex align-items-center gap-1 shadow-sm">
              <Leaf size={13} />
              <span>100% Farm Fresh Quality</span>
            </span>
          </div>

          {/* RIGHT: DETAILS + RATINGS POPUP */}
          <div className="col-md-7 p-4 d-flex flex-column">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2 pe-4">
              {product.category_name && (
                <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-1">
                  {product.category_name}
                </span>
              )}
              <span
                className={`badge rounded-pill px-3 py-1 ${
                  product.stock > 0
                    ? "bg-light text-dark border"
                    : "bg-danger bg-opacity-10 text-danger"
                }`}
              >
                {product.stock > 0 ? `In Stock (${product.stock} ${product.unit_name})` : "Out of Stock"}
              </span>
              <span className="badge bg-warning bg-opacity-10 text-dark border border-warning border-opacity-25 rounded-pill px-3 py-1 d-inline-flex align-items-center gap-1">
                <Star size={12} className="text-warning" fill="#f59e0b" />
                <strong>{avgRating > 0 ? avgRating.toFixed(1) : "New"}</strong>
                {reviewCount > 0 && <span className="text-muted">({reviewCount} reviews)</span>}
              </span>
            </div>

            <h4 className="fw-bold mb-1">{product.name}</h4>

            <div className="d-flex align-items-baseline gap-2 mb-2">
              <span className="fw-bold fs-3 text-success">₹{product.price}</span>
              <span className="text-muted small">/ {product.unit_name}</span>
              <span className="text-muted text-decoration-line-through small ms-1">₹{mrp}</span>
            </div>

            <p className="text-muted small mb-3">
              {product.description || "Handpicked fresh grocery delivered to your doorstep in 15 minutes."}
            </p>

            {/* QUANTITY + ADD TO CART */}
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <div className="d-inline-flex align-items-center border rounded-pill px-2 py-1 bg-light">
                <button
                  type="button"
                  className="btn btn-sm p-1"
                  disabled={qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="px-3 fw-bold small text-nowrap">
                  {qty} <span className="text-muted fw-normal">{product.unit_name}</span>
                </span>
                <button
                  type="button"
                  className="btn btn-sm p-1"
                  disabled={qty >= product.stock}
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                type="button"
                className="btn btn-fm-primary flex-grow-1 d-inline-flex align-items-center justify-content-center gap-2 py-2"
                disabled={product.stock === 0 || adding}
                onClick={handleAddToCart}
              >
                <ShoppingCart size={16} />
                <span>
                  {product.stock === 0
                    ? "Out of Stock"
                    : adding
                    ? "Adding..."
                    : `Add — ₹${(Number(product.price) * qty).toFixed(2)}`}
                </span>
              </button>
            </div>

            {/* MINI TRUST ROW */}
            <div className="d-flex flex-wrap gap-3 small text-muted pb-3 mb-3 border-bottom">
              <span className="d-inline-flex align-items-center gap-1">
                <Truck size={14} className="text-success" /> 15-Min Delivery
              </span>
              <span className="d-inline-flex align-items-center gap-1">
                <ShieldCheck size={14} className="text-success" /> Quality Checked
              </span>
            </div>

            {/* CUSTOMER RATINGS & REVIEWS PREVIEW */}
            <div className="flex-grow-1">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="fw-bold small d-inline-flex align-items-center gap-1">
                  <MessageSquare size={14} className="text-success" />
                  Customer Ratings &amp; Reviews
                </span>
                <button
                  type="button"
                  className="btn btn-link btn-sm text-success fw-semibold p-0 text-decoration-none d-inline-flex align-items-center gap-1"
                  onClick={() => {
                    onClose();
                    navigate(`/product/${product.id}`);
                  }}
                >
                  <span>Full Details &amp; Rate</span>
                  <ArrowRight size={13} />
                </button>
              </div>

              {loadingReviews ? (
                <p className="text-muted small mb-0">Loading reviews...</p>
              ) : reviews.length === 0 ? (
                <p className="text-muted small mb-0">
                  No reviews yet. Click &ldquo;Full Details &amp; Rate&rdquo; to be the first!
                </p>
              ) : (
                <div className="d-flex flex-column gap-2" style={{ maxHeight: "155px", overflowY: "auto" }}>
                  {reviews.slice(0, 3).map((rev) => (
                    <div key={rev.id} className="p-2 rounded-3 bg-light border">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="fw-semibold small text-dark">{rev.user_name}</span>
                        <span className="d-inline-flex align-items-center gap-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              size={11}
                              className={s <= rev.rating ? "text-warning" : "text-muted"}
                              fill={s <= rev.rating ? "#f59e0b" : "none"}
                            />
                          ))}
                        </span>
                      </div>
                      {rev.comment && (
                        <p className="text-muted mb-0" style={{ fontSize: "0.78rem" }}>
                          {rev.comment}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductQuickViewModal;
