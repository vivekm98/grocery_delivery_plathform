import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Truck,
} from "lucide-react";
import axiosInstance from "./axiosInstance";
import Footer from "./Footer";
import RazorpayTestModal from "./RazorpayTestModal";
import { useToast } from "./ToastContext";
import { useCart } from "./CartContext";

const PAYMENT_OPTIONS = [
  {
    value: "Cash on Delivery",
    label: "Cash on Delivery",
    hint: "Pay cash at your doorstep",
    icon: Banknote,
  },
  {
    value: "UPI",
    label: "UPI",
    hint: "GPay / PhonePe / Paytm UPI",
    icon: Smartphone,
  },
  {
    value: "Card",
    label: "Debit / Credit Card",
    hint: "Visa / Mastercard / RuPay",
    icon: CreditCard,
  },
];

const OrderForm = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { showToast } = useToast();
  const { refreshCartCount } = useCart();

  const items = state?.items ?? [];
  const [submitting, setSubmitting] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    country: "India",
    payment_method: "Cash on Delivery",
  });

  useEffect(() => {
    axiosInstance
      .get("/profile/")
      .then((res) => {
        const fullName = [res.data.first_name, res.data.last_name].filter(Boolean).join(" ").trim();
        setForm((prev) => ({
          ...prev,
          name: prev.name || fullName,
          phone: prev.phone || res.data.phone || "",
        }));
      })
      .catch(() => {
        // Ignore if profile cannot be prefilled
      });
  }, []);

  const totalPrice = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const errors = {};
    const trimmedName = form.name.trim();
    const cleanedPhone = form.phone.replace(/[\s\-()]+/g, "").trim();
    const phoneDigits = cleanedPhone.startsWith("+") ? cleanedPhone.slice(1) : cleanedPhone;

    if (trimmedName.length < 2) {
      errors.name = "Please enter your full name (at least 2 characters).";
    }
    if (!/^\d{10,15}$/.test(phoneDigits)) {
      errors.phone = "Enter a valid 10 to 15 digit phone number.";
    }
    if (form.address.trim().length < 5) {
      errors.address = "Please enter a complete street address.";
    }
    if (form.city.trim().length < 2) {
      errors.city = "Please enter a valid city.";
    }
    if (form.state.trim().length < 2) {
      errors.state = "Please enter a valid state.";
    }
    if (form.country.trim().length < 2) {
      errors.country = "Please enter a valid country.";
    }
    return errors;
  };

  const placeOrder = async (methodToSave, txnId = null) => {
    setSubmitting(true);
    setFieldErrors({});
    try {
      await axiosInstance.post("/orders/create/", {
        name: form.name.trim(),
        phone: form.phone.replace(/[\s\-()]+/g, "").trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        country: form.country.trim(),
        payment_method: methodToSave,
        items: items.map((item) => ({
          product: item.product.id,
          quantity: item.quantity,
        })),
      });

      await refreshCartCount();
      showToast(
        txnId
          ? `Payment ${txnId} verified & order placed! 🎉`
          : "Order placed successfully! 🎉"
      );
      navigate("/orders");
    } catch (error) {
      const data = error.response?.data || {};
      const mapped = {};
      for (const key of ["name", "phone", "address", "city", "state", "country", "payment_method"]) {
        if (data[key]) {
          mapped[key] = Array.isArray(data[key]) ? data[key][0] : String(data[key]);
        }
      }
      if (Object.keys(mapped).length > 0) {
        setFieldErrors(mapped);
      }
      const msg = data.error || data.detail || "Failed to place order. Please check your details.";
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!items.length) {
      showToast("Your cart is empty.", "error");
      return;
    }

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      showToast("Please fix the highlighted delivery details.", "error");
      return;
    }

    if (form.payment_method === "Cash on Delivery") {
      await placeOrder("Cash on Delivery");
    } else {
      setShowPaymentModal(true);
    }
  };

  if (!items.length) {
    return (
      <section className="fm-hero py-5" style={{ minHeight: "calc(100vh - 70px)" }}>
        <div className="container" style={{ maxWidth: "680px" }}>
        <div className="fm-card p-5 text-center">
          <div
            className="rounded-circle bg-success bg-opacity-10 text-success d-inline-flex align-items-center justify-content-center mb-3"
            style={{ width: 68, height: 68 }}
          >
            <ShoppingBag size={30} />
          </div>
          <h4 className="fw-bold mb-2">Your checkout basket is empty</h4>
          <p className="text-muted small mb-4">
            Select items from your cart before proceeding to delivery &amp; checkout.
          </p>
          <div className="d-flex justify-content-center gap-2 flex-wrap">
            <button className="btn btn-fm-primary px-4" onClick={() => navigate("/cart")}>
              Go to Cart
            </button>
            <button className="btn btn-fm-outline px-4" onClick={() => navigate("/dashboard")}>
              Browse Groceries
            </button>
          </div>
        </div>
      </div>
      </section>
    );
  }

  return (
    <>
      <section className="fm-hero py-5" style={{ minHeight: "calc(100vh - 180px)" }}>
        <div className="container" style={{ maxWidth: "1120px" }}>
        {/* TOP HERO BAR */}
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
          <div>
            <button
              type="button"
              className="btn btn-sm bg-white border rounded-pill px-3 py-1 mb-2 d-inline-flex align-items-center gap-1 small fw-semibold shadow-sm"
              onClick={() => navigate("/cart")}
            >
              <ArrowLeft size={14} />
              <span>Back to Cart</span>
            </button>
            <div className="d-block">
              <div className="fm-pill-badge mb-2">
                <Lock size={13} />
                <span>Secure Checkout</span>
              </div>
            </div>
            <h2 className="fw-bold mb-1">Checkout &amp; Delivery</h2>
            <p className="text-muted small mb-0">
              Confirm your delivery address and choose your preferred payment method.
            </p>
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className="badge bg-white text-dark border rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1 shadow-sm">
              <Truck size={14} className="text-success" />
              <span>15-Min Express Delivery</span>
            </span>
            <span className="badge bg-white text-dark border rounded-pill px-3 py-2 shadow-sm">
              <strong className="text-success">FREE</strong> Delivery
            </span>
          </div>
        </div>

        {/* 3-STEP CHECKOUT PROGRESS */}
        <div className="fm-card bg-white px-3 py-2 mb-4 d-flex flex-wrap align-items-center justify-content-center gap-2 gap-md-4 small">
          <span className="text-success fw-semibold d-inline-flex align-items-center gap-1">
            <CheckCircle2 size={15} /> 1. Basket
          </span>
          <span className="text-muted">→</span>
          <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-1 fw-bold">
            2. Delivery &amp; Payment
          </span>
          <span className="text-muted">→</span>
          <span className="text-muted">3. Order Confirmed</span>
        </div>

      <div className="row g-4 align-items-start">
        {/* LEFT: SHIPPING & PAYMENT FORM */}
        <div className="col-lg-7">
          <div className="fm-card p-4 p-md-4">
            <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
              <div
                className="rounded-circle bg-success bg-opacity-10 text-success d-inline-flex align-items-center justify-content-center"
                style={{ width: 36, height: 36 }}
              >
                <MapPin size={18} />
              </div>
              <div>
                <h5 className="fw-bold mb-0">Delivery Address</h5>
                <small className="text-muted">Where should we bring your fresh groceries?</small>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    className={`form-control ${fieldErrors.name ? "is-invalid" : ""}`}
                    placeholder="Vicky More"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                  {fieldErrors.name && <div className="invalid-feedback">{fieldErrors.name}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    className={`form-control ${fieldErrors.phone ? "is-invalid" : ""}`}
                    placeholder="e.g. 9876543210"
                    value={form.phone}
                    onChange={handleChange}
                    required
                  />
                  {fieldErrors.phone && <div className="invalid-feedback">{fieldErrors.phone}</div>}
                </div>

                <div className="col-12">
                  <label className="form-label small fw-semibold">Street Address</label>
                  <textarea
                    name="address"
                    rows={2}
                    className={`form-control ${fieldErrors.address ? "is-invalid" : ""}`}
                    placeholder="House / Flat No, Building, Street, Landmark"
                    value={form.address}
                    onChange={handleChange}
                    required
                  />
                  {fieldErrors.address && <div className="invalid-feedback">{fieldErrors.address}</div>}
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold">City</label>
                  <input
                    type="text"
                    name="city"
                    className={`form-control ${fieldErrors.city ? "is-invalid" : ""}`}
                    placeholder="Mumbai"
                    value={form.city}
                    onChange={handleChange}
                    required
                  />
                  {fieldErrors.city && <div className="invalid-feedback">{fieldErrors.city}</div>}
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold">State</label>
                  <input
                    type="text"
                    name="state"
                    className={`form-control ${fieldErrors.state ? "is-invalid" : ""}`}
                    placeholder="Maharashtra"
                    value={form.state}
                    onChange={handleChange}
                    required
                  />
                  {fieldErrors.state && <div className="invalid-feedback">{fieldErrors.state}</div>}
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Country</label>
                  <input
                    type="text"
                    name="country"
                    className={`form-control ${fieldErrors.country ? "is-invalid" : ""}`}
                    value={form.country}
                    onChange={handleChange}
                    required
                  />
                  {fieldErrors.country && <div className="invalid-feedback">{fieldErrors.country}</div>}
                </div>
              </div>

              {/* PAYMENT METHOD */}
              <div className="mt-4 pt-3 border-top">
                <div className="d-flex align-items-center gap-2 mb-3">
                  <div
                    className="rounded-circle bg-success bg-opacity-10 text-success d-inline-flex align-items-center justify-content-center"
                    style={{ width: 32, height: 32 }}
                  >
                    <CreditCard size={16} />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-0">Payment Method</h6>
                    <small className="text-muted">100% secure encrypted payments</small>
                  </div>
                </div>

                <div className="row g-2">
                  {PAYMENT_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const active = form.payment_method === option.value;
                    return (
                      <div key={option.value} className="col-md-4">
                        <label
                          className={`d-flex flex-column justify-content-between p-3 rounded-3 border h-100 ${
                            active
                              ? "border-success bg-success bg-opacity-10 shadow-sm"
                              : "bg-light"
                          }`}
                          style={{ cursor: "pointer" }}
                        >
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <Icon size={18} className={active ? "text-success" : "text-muted"} />
                            <input
                              type="radio"
                              name="payment_method"
                              value={option.value}
                              checked={active}
                              onChange={handleChange}
                              className="form-check-input mt-0"
                            />
                          </div>
                          <div>
                            <span className="fw-bold small d-block">{option.label}</span>
                            <span className="text-muted" style={{ fontSize: "0.75rem" }}>
                              {option.hint}
                            </span>
                          </div>
                        </label>
                      </div>
                    );
                  })}
                </div>
                {fieldErrors.payment_method && (
                  <small className="text-danger d-block mt-1">{fieldErrors.payment_method}</small>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-fm-primary w-100 py-3 mt-4 fw-bold d-flex align-items-center justify-content-center gap-2"
                disabled={submitting}
              >
                <CheckCircle2 size={18} />
                <span>
                  {submitting
                    ? "Placing Order..."
                    : form.payment_method === "Cash on Delivery"
                    ? `Confirm Order — ₹${totalPrice.toFixed(2)}`
                    : `Proceed to Pay — ₹${totalPrice.toFixed(2)}`}
                </span>
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT: STICKY ORDER SUMMARY */}
        <div className="col-lg-5">
          <div className="fm-card p-4 position-sticky" style={{ top: "90px" }}>
            <div className="d-flex justify-content-between align-items-center pb-3 mb-3 border-bottom">
              <h5 className="fw-bold mb-0">Order Summary</h5>
              <span className="badge bg-light text-dark border rounded-pill px-3 py-1">
                {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
              </span>
            </div>

            <div className="d-flex flex-column gap-3 mb-3" style={{ maxHeight: "320px", overflowY: "auto" }}>
              {items.map((item) => (
                <div key={item.id} className="d-flex align-items-center gap-3">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="rounded-3 bg-light p-1 flex-shrink-0"
                    style={{ width: 52, height: 52, objectFit: "contain" }}
                  />
                  <div className="flex-grow-1 min-w-0">
                    <div className="fw-semibold small text-truncate">{item.product.name}</div>
                    <div className="text-muted" style={{ fontSize: "0.78rem" }}>
                      Qty: {item.quantity} {item.unit_name || item.product.unit_name || ""} × ₹{item.product.price}
                    </div>
                  </div>
                  <div className="fw-bold small text-dark flex-shrink-0">
                    ₹{(item.product.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-top pt-3 d-flex flex-column gap-2 small">
              <div className="d-flex justify-content-between text-muted">
                <span>Subtotal</span>
                <span>₹{totalPrice.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between text-muted">
                <span>Express Delivery</span>
                <span className="text-success fw-semibold">FREE</span>
              </div>
              <div className="d-flex justify-content-between align-items-center border-top pt-3 mt-1">
                <span className="fw-bold fs-6">Grand Total</span>
                <span className="fw-bold fs-4 text-success">₹{totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-3 p-3 rounded-3 bg-light d-flex align-items-center gap-2 small text-muted">
              <ShieldCheck size={18} className="text-success flex-shrink-0" />
              <span>Freshness guaranteed. Easy cancellation while order is Pending.</span>
            </div>
          </div>
        </div>
      </div>
      </div>

      {showPaymentModal && (
        <RazorpayTestModal
          amount={totalPrice}
          customerName={form.name.trim()}
          customerPhone={form.phone.trim()}
          initialMethod={form.payment_method}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={async ({ method, transactionId }) => {
            setShowPaymentModal(false);
            await placeOrder(method, transactionId);
          }}
        />
      )}
    </section>
    <Footer />
    </>
  );
};

export default OrderForm;
