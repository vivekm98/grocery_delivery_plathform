import React from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Plus, Star } from "lucide-react";

const ProductCard = ({ product, onAddToCart, onQuickView }) => {
  const navigate = useNavigate();
  const avgRating = Number(product.avg_rating || 0);
  const reviewCount = Number(product.review_count || 0);
  const mrp = Math.round(Number(product.price || 0) * 1.18);

  return (
    <div
      className="fm-card fm-card-hover fm-product-card h-100 d-flex flex-column overflow-hidden position-relative bg-white"
      style={{ cursor: "pointer" }}
      onClick={() => navigate(`/product/${product.id}`)}
    >
      {/* IMAGE STAGE */}
      <div
        className="fm-product-stage position-relative p-2 p-sm-3 text-center overflow-hidden"
        style={{
          background: "linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)",
        }}
      >
        {/* TOP-LEFT DISCOUNT PILL */}
        <span
          className="badge bg-success rounded-pill px-2 py-1 position-absolute top-0 start-0 m-2 fw-bold shadow-sm"
          style={{ fontSize: "0.68rem", zIndex: 2 }}
        >
          15% OFF
        </span>

        {/* TOP-RIGHT FRONT RATING POP-UP PILL */}
        <button
          type="button"
          className="fm-rating-pill position-absolute top-0 end-0 m-2 d-inline-flex align-items-center gap-1 shadow-sm"
          style={{ zIndex: 2 }}
          title="Quick View & Ratings"
          onClick={(e) => {
            e.stopPropagation();
            if (onQuickView) onQuickView(product);
          }}
        >
          <Star size={12} className="text-warning" fill="#f59e0b" />
          <span className="fw-bold text-dark">
            {avgRating > 0 ? avgRating.toFixed(1) : "New"}
          </span>
          {reviewCount > 0 && (
            <span className="text-muted">({reviewCount})</span>
          )}
        </button>

        <img
          src={product.image}
          alt={product.name}
          className="h-100 w-100 fm-product-img"
          style={{ objectFit: "contain" }}
        />

        {/* BOTTOM-RIGHT QUICK VIEW EYE BUTTON */}
        {onQuickView && (
          <button
            type="button"
            className="fm-quickview-btn btn btn-sm bg-white border rounded-pill px-2 py-1 position-absolute bottom-0 end-0 m-2 d-inline-flex align-items-center gap-1 shadow-sm"
            style={{ fontSize: "0.72rem", zIndex: 2 }}
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
          >
            <Eye size={13} className="text-success" />
            <span className="fw-semibold text-dark">Quick View</span>
          </button>
        )}
      </div>

      {/* CARD BODY */}
      <div className="p-2 p-sm-3 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-center gap-1 mb-1">
          {product.category_name && (
            <span
              className="badge bg-success bg-opacity-10 text-success rounded-pill text-truncate"
              style={{ fontSize: "0.68rem", maxWidth: "70%" }}
            >
              {product.category_name}
            </span>
          )}
          {product.stock === 0 && (
            <span
              className="badge bg-danger bg-opacity-10 text-danger rounded-pill"
              style={{ fontSize: "0.68rem" }}
            >
              Out of Stock
            </span>
          )}
        </div>

        <h6 className="fw-bold mb-1 text-truncate text-dark">{product.name}</h6>
        {product.description && (
          <p
            className="text-muted mb-2 text-truncate d-none d-sm-block"
            style={{ fontSize: "0.76rem" }}
          >
            {product.description}
          </p>
        )}

        <div className="mt-auto d-flex flex-wrap justify-content-between align-items-end gap-2 pt-2 border-top">
          <div>
            <div className="d-flex align-items-baseline gap-1">
              <span className="fw-bold fs-6 fs-sm-5 text-success">₹{product.price}</span>
              <span className="text-muted text-decoration-line-through" style={{ fontSize: "0.72rem" }}>
                ₹{mrp}
              </span>
            </div>
            <span className="text-muted d-block" style={{ fontSize: "0.72rem" }}>
              per {product.unit_name}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-fm-primary btn-sm px-2 px-sm-3 py-1 py-sm-2 d-flex align-items-center gap-1"
            disabled={product.stock === 0}
            onClick={(e) => onAddToCart(e, product.id, product.name)}
          >
            <Plus size={14} />
            <span>{product.stock === 0 ? "Out" : "Add"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
