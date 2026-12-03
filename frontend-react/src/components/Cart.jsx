import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckSquare,
  Minus,
  Plus,
  Repeat,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
} from "lucide-react";
import axiosInstance from "./axiosInstance";
import Footer from "./Footer";
import { useToast } from "./ToastContext";
import { useCart } from "./CartContext";

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { refreshCartCount } = useCart();

  useEffect(() => {
    axiosInstance
      .get("/cart/")
      .then((res) => {
        const items = res.data.items || res.data || [];
        setCartItems(items);
        setSelectedItems(items);
      })
      .catch(() => {
        showToast("Failed to load cart.", "error");
      })
      .finally(() => setLoading(false));
  }, [showToast]);

  const toggleSelect = (item) => {
    setSelectedItems((prev) =>
      prev.some((i) => i.id === item.id)
        ? prev.filter((i) => i.id !== item.id)
        : [...prev, item]
    );
  };

  const allSelected =
    cartItems.length > 0 && selectedItems.length === cartItems.length;

  const toggleSelectAll = () => {
    setSelectedItems(allSelected ? [] : [...cartItems]);
  };

  const updateQuantity = async (itemId, newQty) => {
    const item = cartItems.find((i) => i.id === itemId);
    if (!item || newQty < 1) return;

    if (newQty > item.product.stock) {
      showToast(`Only ${item.product.stock} items available in stock.`, "error");
      return;
    }

    setCartItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, quantity: newQty } : i))
    );
    setSelectedItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, quantity: newQty } : i))
    );

    await axiosInstance.put(`/cart/update/${itemId}/`, { quantity: newQty });
    refreshCartCount();
  };

  const removeFromCart = async (itemId, name) => {
    setCartItems((prev) => prev.filter((i) => i.id !== itemId));
    setSelectedItems((prev) => prev.filter((i) => i.id !== itemId));
    await axiosInstance.delete(`/cart/remove/${itemId}/`);
    refreshCartCount();
    showToast(`${name} removed from cart.`);
  };

  const totalPrice = selectedItems.reduce(
    (sum, item) => sum + Number(item.product.price || 0) * item.quantity,
    0
  );

  const totalUnits = selectedItems.reduce((sum, item) => sum + item.quantity, 0);

  const hasStockIssue = selectedItems.some(
    (item) => item.quantity > item.product.stock
  );

  const handleOrder = () => {
    if (!selectedItems.length) {
      showToast("Please select at least one item to checkout.", "error");
      return;
    }
    if (hasStockIssue) {
      showToast(
        "Some selected items exceed available stock. Please adjust quantities.",
        "error"
      );
      return;
    }
    navigate("/order", { state: { items: selectedItems } });
  };

  if (loading) {
    return (
      <section className="fm-hero py-5" style={{ minHeight: "calc(100vh - 180px)" }}>
        <div className="container py-5 text-center">
          <div className="spinner-border text-success"></div>
          <p className="mt-2 text-muted small">Loading your basket...</p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="fm-hero py-5" style={{ minHeight: "calc(100vh - 180px)" }}>
        <div className="container" style={{ maxWidth: "1120px" }}>
          {/* TOP HERO HEADER */}
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <div className="fm-pill-badge mb-2">
                <ShoppingBag size={14} />
                <span>Fresh Basket</span>
              </div>
              <h2 className="fw-bold mb-1">Your Shopping Basket</h2>
              <p className="text-muted small mb-0">
                Review your fresh picks, adjust quantities, and check out in seconds.
              </p>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <span className="badge bg-white text-dark border rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1">
                <Truck size={14} className="text-success" /> 15-Min Express Delivery
              </span>
              <span className="badge bg-white text-dark border rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1">
                <ShieldCheck size={14} className="text-success" /> 100% Fresh Guarantee
              </span>
            </div>
          </div>

          {cartItems.length === 0 ? (
            <div className="fm-card p-5 text-center bg-white">
              <div
                className="rounded-circle bg-success bg-opacity-10 text-success d-inline-flex align-items-center justify-content-center mb-3"
                style={{ width: 72, height: 72 }}
              >
                <ShoppingBag size={34} />
              </div>
              <h4 className="fw-bold mb-2">Your basket is empty</h4>
              <p className="text-muted small mb-4">
                Looks like you haven&apos;t added any fresh groceries yet. Explore farm-fresh produce, dairy, and pantry staples!
              </p>
              <button
                className="btn btn-fm-primary px-4 py-2"
                onClick={() => navigate("/dashboard")}
              >
                Browse Groceries
              </button>
            </div>
          ) : (
            <div className="row g-4 align-items-start">
              {/* LEFT: CART ITEMS */}
              <div className="col-lg-8">
                {/* SELECT ALL BAR */}
                <div className="fm-card bg-white px-3 py-2 mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <label
                    className="d-inline-flex align-items-center gap-2 mb-0 fw-semibold small"
                    style={{ cursor: "pointer" }}
                  >
                    <input
                      type="checkbox"
                      className="form-check-input mt-0"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                    />
                    <CheckSquare size={15} className="text-success" />
                    <span>
                      Select All ({selectedItems.length} of {cartItems.length} items)
                    </span>
                  </label>

                  <Link
                    to="/dashboard"
                    className="text-success fw-semibold small text-decoration-none"
                  >
                    + Add more groceries
                  </Link>
                </div>

                <div className="d-flex flex-column gap-3">
                  {cartItems.map((item) => {
                    const isSelected = selectedItems.some((i) => i.id === item.id);
                    const unitLabel = item.unit_name || item.product.unit_name;
                    const outOfStock = item.product.stock === 0;
                    const exceedsStock = item.quantity > item.product.stock;

                    return (
                      <div
                        key={item.id}
                        className={`fm-card bg-white p-3 p-md-4 ${
                          isSelected ? "border-success border-opacity-50" : "opacity-75"
                        }`}
                      >
                        <div className="d-flex flex-column flex-md-row align-items-stretch align-items-md-center gap-3">
                          <div className="d-flex align-items-center gap-3 flex-grow-1 min-w-0">
                            <input
                              type="checkbox"
                              className="form-check-input mt-0 flex-shrink-0"
                              checked={isSelected}
                              onChange={() => toggleSelect(item)}
                              aria-label={`Select ${item.product.name}`}
                            />

                            <div
                              className="rounded-3 bg-light p-2 flex-shrink-0 d-flex align-items-center justify-content-center"
                              style={{ width: 72, height: 72, cursor: "pointer" }}
                              onClick={() => navigate(`/product/${item.product.id}`)}
                            >
                              <img
                                src={item.product.image}
                                alt={item.product.name}
                                className="h-100 w-100"
                                style={{ objectFit: "contain" }}
                              />
                            </div>

                            <div className="flex-grow-1 min-w-0">
                              {item.product.category_name && (
                                <span
                                  className="badge bg-success bg-opacity-10 text-success rounded-pill mb-1"
                                  style={{ fontSize: "0.7rem" }}
                                >
                                  {item.product.category_name}
                                </span>
                              )}
                              <h6
                                className="fw-bold mb-1 text-truncate"
                                style={{ cursor: "pointer" }}
                                onClick={() => navigate(`/product/${item.product.id}`)}
                              >
                                {item.product.name}
                              </h6>
                              <div className="text-muted small">
                                ₹{Number(item.product.price).toFixed(2)} / {unitLabel}
                              </div>
                              {exceedsStock && (
                                <div className="mt-1">
                                  <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill">
                                    {outOfStock
                                      ? "Out of stock"
                                      : `Only ${item.product.stock} ${unitLabel} left in stock`}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="d-flex align-items-center justify-content-between justify-content-md-end gap-3 pt-2 pt-md-0 border-top border-md-0">
                            {/* QUANTITY STEPPER */}
                            <div className="d-inline-flex align-items-center border rounded-pill px-2 py-1 bg-light">
                              <button
                                type="button"
                                className="btn btn-sm p-1"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                disabled={item.quantity <= 1}
                                aria-label="Decrease quantity"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="px-2 fw-bold small text-nowrap">
                                {item.quantity}{" "}
                                <span className="text-muted fw-normal">{unitLabel}</span>
                              </span>
                              <button
                                type="button"
                                className="btn btn-sm p-1"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                aria-label="Increase quantity"
                              >
                                <Plus size={14} />
                              </button>
                            </div>

                            {/* LINE TOTAL */}
                            <div className="text-end" style={{ minWidth: "78px" }}>
                              <div className="fw-bold fs-6 text-success">
                                ₹{(Number(item.product.price) * item.quantity).toFixed(2)}
                              </div>
                            </div>

                            <button
                              type="button"
                              className="btn btn-light border text-danger rounded-circle p-2 flex-shrink-0"
                              title="Remove item"
                              aria-label={`Remove ${item.product.name}`}
                              onClick={() => removeFromCart(item.id, item.product.name)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT: ORDER SUMMARY CARD */}
              <div className="col-lg-4">
                <div className="fm-card bg-white p-4 position-sticky" style={{ top: "88px" }}>
                  <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                    <Sparkles size={18} className="text-success" />
                    <h5 className="fw-bold mb-0">Order Summary</h5>
                  </div>

                  <div className="d-flex flex-column gap-2 small mb-3">
                    <div className="d-flex justify-content-between text-muted">
                      <span>Selected Items</span>
                      <span className="fw-semibold text-dark">{selectedItems.length}</span>
                    </div>
                    <div className="d-flex justify-content-between text-muted">
                      <span>Total Quantity</span>
                      <span className="fw-semibold text-dark">{totalUnits}</span>
                    </div>
                    <div className="d-flex justify-content-between text-muted">
                      <span>Express Delivery</span>
                      <span className="text-success fw-semibold">FREE</span>
                    </div>
                  </div>

                  <div className="border-top pt-3 d-flex justify-content-between align-items-center mb-4">
                    <span className="fw-bold">Grand Total</span>
                    <span className="fw-bold fs-4 text-success">₹{totalPrice.toFixed(2)}</span>
                  </div>

                  <button
                    type="button"
                    className="btn btn-fm-primary w-100 py-2 d-flex align-items-center justify-content-center gap-2"
                    onClick={handleOrder}
                    disabled={selectedItems.length === 0}
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight size={18} />
                  </button>

                  <div className="mt-3 p-3 rounded-3 bg-light d-flex align-items-center gap-2 small text-muted">
                    <Repeat size={17} className="text-success flex-shrink-0" />
                    <span>
                      Buy these often?{" "}
                      <Link to="/subscriptions" className="text-success fw-semibold">
                        Create a subscription
                      </Link>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </>
  );
};

export default Cart;
