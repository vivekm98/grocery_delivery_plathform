import React, { useContext, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Minus, Plus, ShoppingCart } from "lucide-react";
import axiosInstance from "./axiosInstance";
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
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const relatedScrollRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setLoading(true);
    const fetchProduct = async () => {
      try {
        const res = await axiosInstance.get(`/products/${id}/`);
        const current = res.data;
        setProduct(current);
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
          if (merged.length >= 10) break;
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

  const scrollRelated = (direction) => {
    if (!relatedScrollRef.current) return;
    relatedScrollRef.current.scrollBy({
      left: direction * 260,
      behavior: "smooth",
    });
  };

  const handleQuantityChange = (value) => {
    if (value < 1 || (product && value > product.stock)) return;
    setQuantity(value);
  };

  const addToCart = async () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    if (quantity > product.stock) {
      showToast("Quantity exceeds available stock.", "error");
      return;
    }

    try {
      await axiosInstance.post("/cart/add/", {
        product_id: product.id,
        quantity,
      });
      await refreshCartCount();
      showToast(`Added ${quantity} x ${product.name} to cart!`);
    } catch {
      navigate("/login");
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-5 text-center">
        <h5>Product not found</h5>
      </div>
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

  return (
    <div className="container py-5" style={{ maxWidth: "960px" }}>
      <button
        className="btn btn-light border rounded-pill px-3 py-1 mb-4 d-inline-flex align-items-center gap-2 small fw-semibold"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={16} />
        <span>Back</span>
      </button>

      <div className="fm-card p-4 p-lg-5">
        <div className="row g-4 align-items-center">
          <div className="col-md-5 text-center bg-light rounded-4 p-4">
            <img
              src={product.image}
              alt={product.name}
              className="img-fluid"
              style={{ maxHeight: "340px", objectFit: "contain" }}
            />
          </div>

          <div className="col-md-7">
            <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2 mb-2">
              {product.category_name}
            </span>
            <h2 className="fw-bold mb-2">{product.name}</h2>

            <div className="d-flex align-items-center gap-3 mb-3">
              <h3 className="fw-bold text-success mb-0">
                ₹{product.price}
                <span className="fs-6 text-muted fw-normal"> / {product.unit_name}</span>
              </h3>
              <span className={`badge rounded-pill px-3 py-2 ${stockClass}`}>{stockStatus}</span>
            </div>

            <p className="text-muted mb-4">
              {product.description || "Freshly sourced quality grocery item delivered to your doorstep."}
            </p>

            {/* QUANTITY & ADD TO CART */}
            <div className="d-flex flex-wrap align-items-center gap-3">
              <div className="d-inline-flex align-items-center border rounded-pill px-2 py-1 bg-light">
                <button
                  className="btn btn-sm rounded-circle"
                  onClick={() => handleQuantityChange(quantity - 1)}
                  disabled={quantity <= 1}
                >
                  <Minus size={16} />
                </button>
                <span className="px-3 fw-bold">{quantity}</span>
                <button
                  className="btn btn-sm rounded-circle"
                  onClick={() => handleQuantityChange(quantity + 1)}
                  disabled={quantity >= product.stock}
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                className="btn btn-fm-primary px-4 py-2 d-inline-flex align-items-center gap-2"
                disabled={product.stock === 0}
                onClick={addToCart}
              >
                <ShoppingCart size={18} />
                <span>Add to Cart — ₹{(product.price * quantity).toFixed(2)}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* RELATED PRODUCTS CAROUSEL (AMAZON-STYLE HORIZONTAL SCROLL) */}
      {relatedProducts.length > 0 && (
        <div className="mt-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <span className="text-success fw-bold small text-uppercase">More Like This</span>
              <h4 className="fw-bold mb-0">Related Groceries</h4>
            </div>
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-light border rounded-circle p-2"
                aria-label="Scroll left"
                onClick={() => scrollRelated(-1)}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="btn btn-light border rounded-circle p-2"
                aria-label="Scroll right"
                onClick={() => scrollRelated(1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div
            ref={relatedScrollRef}
            className="d-flex gap-3 pb-2"
            style={{ overflowX: "auto", scrollBehavior: "smooth" }}
          >
            {relatedProducts.map((item) => (
              <div
                key={item.id}
                className="fm-card fm-card-hover flex-shrink-0 overflow-hidden d-flex flex-column"
                style={{ width: "210px", cursor: "pointer" }}
                onClick={() => navigate(`/product/${item.id}`)}
              >
                <div className="bg-light p-3 text-center" style={{ height: "145px" }}>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-100 w-100"
                    style={{ objectFit: "contain" }}
                  />
                </div>
                <div className="p-3 d-flex flex-column flex-grow-1">
                  <span className="text-muted small text-truncate">{item.category_name}</span>
                  <h6 className="fw-bold mb-1 text-truncate">{item.name}</h6>
                  <div className="mt-auto pt-1">
                    <span className="fw-bold text-success">₹{item.price}</span>
                    <span className="text-muted small"> / {item.unit_name}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
