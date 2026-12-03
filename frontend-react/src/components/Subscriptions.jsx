import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Calendar,
  CheckCircle2,
  Minus,
  Plus,
  Repeat,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import axiosInstance from "./axiosInstance";
import Footer from "./Footer";
import { useToast } from "./ToastContext";

const Subscriptions = () => {
  const { showToast } = useToast();
  const location = useLocation();
  const [subscriptions, setSubscriptions] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [pickerSearch, setPickerSearch] = useState("");
  const [pickerCategory, setPickerCategory] = useState("all");

  const defaultNextDate = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const [planItems, setPlanItems] = useState(() =>
    Array.isArray(location.state?.prefillItems) ? location.state.prefillItems : []
  );
  const [frequency, setFrequency] = useState("weekly");
  const [nextDate, setNextDate] = useState(defaultNextDate);

  useEffect(() => {
    Promise.all([
      axiosInstance.get("/subscription/"),
      axiosInstance.get("/categories/"),
      axiosInstance.get("/products/?page=1&page_size=50"),
      axiosInstance.get("/products/?page=2&page_size=50").catch(() => ({ data: { results: [] } })),
    ])
      .then(([subRes, catRes, prodRes1, prodRes2]) => {
        setSubscriptions(Array.isArray(subRes.data) ? subRes.data : []);
        setCategories(Array.isArray(catRes.data) ? catRes.data : []);
        const items1 = Array.isArray(prodRes1.data)
          ? prodRes1.data
          : prodRes1.data?.results || [];
        const items2 = Array.isArray(prodRes2.data)
          ? prodRes2.data
          : prodRes2.data?.results || [];
        setProducts([...items1, ...items2]);
      })
      .catch(() => {
        showToast("Failed to load subscriptions.", "error");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [showToast]);

  const filteredProducts = products.filter((p) => {
    const matchesCat =
      pickerCategory === "all" || String(p.category) === String(pickerCategory);
    const q = pickerSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.category_name || "").toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const handleAddItemToPlan = (product) => {
    setPlanItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateQty = (prodId, delta) => {
    setPlanItems((prev) =>
      prev
        .map((i) =>
          i.product.id === prodId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemovePlanItem = (prodId) => {
    setPlanItems((prev) => prev.filter((i) => i.product.id !== prodId));
  };

  const planTotal = planItems.reduce(
    (sum, item) => sum + Number(item.product.price || 0) * item.quantity,
    0
  );

  const handleCreate = async (e) => {
    e.preventDefault();
    if (planItems.length === 0) {
      showToast("Please add at least one product to your subscription plan.", "error");
      return;
    }
    if (!nextDate) {
      showToast("Please select a delivery date.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await axiosInstance.post("/subscription/", {
        frequency,
        next_delivery_date: nextDate,
        items: planItems.map((i) => ({
          product: i.product.id,
          quantity: i.quantity,
        })),
      });
      setSubscriptions((prev) => [res.data, ...prev]);
      setPlanItems([]);
      showToast("Multi-product subscription scheduled!");
    } catch (err) {
      const msg =
        err.response?.data?.items?.[0] ||
        err.response?.data?.next_delivery_date?.[0] ||
        err.response?.data?.detail ||
        "Could not create subscription.";
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axiosInstance.delete(`/subscription/${id}/`);
      setSubscriptions((prev) => prev.filter((s) => s.id !== id));
      showToast("Subscription cancelled.");
    } catch {
      showToast("Could not cancel subscription.", "error");
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success"></div>
        <p className="mt-2 text-muted small">Loading your subscriptions...</p>
      </div>
    );
  }

  return (
    <>
      <section className="fm-hero py-5" style={{ minHeight: "calc(100vh - 180px)" }}>
        <div className="container" style={{ maxWidth: "1140px" }}>
          {/* TOP HERO HEADER */}
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <div className="fm-pill-badge mb-2">
                <Repeat size={14} />
                <span>Multi-Product Auto-Delivery</span>
              </div>
              <h2 className="fw-bold mb-1">Grocery Subscriptions</h2>
              <p className="text-muted small mb-0">
                Search, filter, and bundle multiple groceries into one weekly or monthly auto-delivery plan.
              </p>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <span className="badge bg-white text-dark border rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1">
                <Truck size={14} className="text-success" /> Free Delivery
              </span>
              <span className="badge bg-white text-dark border rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1">
                <ShieldCheck size={14} className="text-success" /> Cancel Anytime
              </span>
            </div>
          </div>

          <div className="row g-4 align-items-start">
            {/* LEFT: SEARCHABLE PRODUCT PICKER + PLAN BUILDER */}
            <div className="col-lg-6">
              <div className="fm-card p-4 bg-white">
                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                  <Sparkles size={18} className="text-success" />
                  <h5 className="fw-bold mb-0">Build Your Subscription Basket</h5>
                </div>

                {/* SEARCH + CATEGORY FILTER */}
                <div className="input-group mb-2">
                  <span className="input-group-text bg-light border-end-0 text-muted">
                    <Search size={15} />
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0"
                    placeholder="Search groceries (e.g. Milk, Apple, Paneer)..."
                    value={pickerSearch}
                    onChange={(e) => setPickerSearch(e.target.value)}
                  />
                  {pickerSearch && (
                    <button
                      type="button"
                      className="btn btn-light border"
                      onClick={() => setPickerSearch("")}
                      aria-label="Clear search"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <div className="d-flex gap-1 pb-2 mb-2" style={{ overflowX: "auto" }}>
                  <button
                    type="button"
                    className={`btn btn-sm rounded-pill px-3 flex-shrink-0 fw-semibold ${
                      pickerCategory === "all" ? "btn-success" : "btn-light border"
                    }`}
                    style={{ fontSize: "0.75rem" }}
                    onClick={() => setPickerCategory("all")}
                  >
                    All ({products.length})
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      className={`btn btn-sm rounded-pill px-3 flex-shrink-0 fw-semibold ${
                        String(pickerCategory) === String(cat.id)
                          ? "btn-success"
                          : "btn-light border"
                      }`}
                      style={{ fontSize: "0.75rem" }}
                      onClick={() => setPickerCategory(cat.id)}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>

                {/* SCROLLABLE VISUAL PRODUCT LIST */}
                <div
                  className="d-flex flex-column gap-2 p-2 rounded-3 bg-light border mb-3"
                  style={{ maxHeight: "235px", overflowY: "auto" }}
                >
                  {filteredProducts.length === 0 ? (
                    <div className="text-center small text-muted py-3">
                      No groceries match &ldquo;{pickerSearch}&rdquo;.
                    </div>
                  ) : (
                    filteredProducts.map((product) => {
                      const inPlan = planItems.find((i) => i.product.id === product.id);
                      return (
                        <div
                          key={product.id}
                          className="bg-white rounded-3 p-2 border d-flex align-items-center gap-2"
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            className="rounded-2 bg-light p-1 flex-shrink-0"
                            style={{ width: 42, height: 42, objectFit: "contain" }}
                          />
                          <div className="flex-grow-1 min-w-0">
                            <div className="fw-semibold small text-truncate">{product.name}</div>
                            <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                              {product.category_name} •{" "}
                              <span className="text-success fw-bold">
                                ₹{product.price}/{product.unit_name}
                              </span>
                            </div>
                          </div>

                          {inPlan ? (
                            <div className="d-inline-flex align-items-center border border-success rounded-pill px-1 bg-success bg-opacity-10">
                              <button
                                type="button"
                                className="btn btn-sm p-1 text-success"
                                onClick={() => handleUpdateQty(product.id, -1)}
                              >
                                <Minus size={12} />
                              </button>
                              <span className="px-2 small fw-bold text-success">
                                {inPlan.quantity} {product.unit_name}
                              </span>
                              <button
                                type="button"
                                className="btn btn-sm p-1 text-success"
                                onClick={() => handleUpdateQty(product.id, 1)}
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-fm-primary btn-sm px-3 py-1 d-inline-flex align-items-center gap-1 flex-shrink-0"
                              onClick={() => handleAddItemToPlan(product)}
                            >
                              <Plus size={13} />
                              <span>Add</span>
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* SELECTED BASKET SUMMARY CHIPS */}
                {planItems.length > 0 && (
                  <div className="mb-3 p-2 rounded-3 bg-success bg-opacity-10 border border-success border-opacity-25">
                    <div className="d-flex justify-content-between align-items-center px-1 mb-1">
                      <span className="small fw-bold text-success">
                        Selected in Plan ({planItems.length})
                      </span>
                      <span className="small fw-bold text-success">₹{planTotal.toFixed(2)}</span>
                    </div>
                    <div className="d-flex flex-wrap gap-1">
                      {planItems.map((it) => (
                        <span
                          key={it.product.id}
                          className="badge bg-white text-dark border rounded-pill px-2 py-1 d-inline-flex align-items-center gap-1 fw-semibold"
                        >
                          <span>
                            {it.product.name} ×{it.quantity}
                          </span>
                          <button
                            type="button"
                            className="btn btn-link p-0 text-danger lh-1"
                            onClick={() => handleRemovePlanItem(it.product.id)}
                            aria-label={`Remove ${it.product.name}`}
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <form onSubmit={handleCreate}>
                  {/* VISUAL FREQUENCY CARDS */}
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Delivery Frequency</label>
                    <div className="row g-2">
                      {[
                        { value: "weekly", label: "Weekly", hint: "Every 7 days" },
                        { value: "monthly", label: "Monthly", hint: "Every 30 days" },
                      ].map((opt) => {
                        const active = frequency === opt.value;
                        return (
                          <div key={opt.value} className="col-6">
                            <label
                              className={`d-block p-3 rounded-3 border h-100 ${
                                active ? "border-success bg-success bg-opacity-10" : "bg-light"
                              }`}
                              style={{ cursor: "pointer" }}
                            >
                              <div className="d-flex justify-content-between align-items-center mb-1">
                                <span className="fw-bold small">{opt.label}</span>
                                <input
                                  type="radio"
                                  name="frequency"
                                  value={opt.value}
                                  checked={active}
                                  onChange={() => setFrequency(opt.value)}
                                  className="form-check-input mt-0"
                                />
                              </div>
                              <span className="text-muted" style={{ fontSize: "0.72rem" }}>
                                {opt.hint}
                              </span>
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Next Delivery Date</label>
                    <input
                      type="date"
                      className="form-control"
                      min={defaultNextDate}
                      value={nextDate}
                      onChange={(e) => setNextDate(e.target.value)}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-fm-primary w-100 py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-2"
                    disabled={submitting || planItems.length === 0}
                  >
                    <Repeat size={16} />
                    <span>
                      {submitting
                        ? "Scheduling..."
                        : `Start Subscription (${planItems.length} ${planItems.length === 1 ? "item" : "items"})`}
                    </span>
                  </button>
                </form>
              </div>
            </div>

            {/* RIGHT: ACTIVE SUBSCRIPTIONS */}
            <div className="col-lg-6">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">
                  Active Plans{" "}
                  <span className="badge bg-success bg-opacity-10 text-success rounded-pill ms-1">
                    {subscriptions.length}
                  </span>
                </h5>
                <Link to="/" className="text-success fw-semibold small">
                  Browse More Items →
                </Link>
              </div>

              {subscriptions.length === 0 ? (
                <div className="fm-card p-5 text-center bg-white">
                  <div
                    className="rounded-circle bg-success bg-opacity-10 text-success d-inline-flex align-items-center justify-content-center mb-3"
                    style={{ width: 64, height: 64 }}
                  >
                    <Repeat size={28} />
                  </div>
                  <h5 className="fw-bold mb-2">No active subscriptions yet</h5>
                  <p className="text-muted small mb-0" style={{ maxWidth: "380px", margin: "0 auto" }}>
                    Search &amp; add multiple groceries on the left to schedule effortless weekly or monthly deliveries.
                  </p>
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {subscriptions.map((sub) => {
                    const items =
                      sub.items && sub.items.length > 0
                        ? sub.items
                        : sub.product_detail
                        ? [{ id: sub.id, product_detail: sub.product_detail, quantity: 1 }]
                        : [];
                    const subTotal =
                      sub.total_amount ??
                      items.reduce(
                        (s, it) => s + Number(it.product_detail?.price || 0) * (it.quantity || 1),
                        0
                      );

                    return (
                      <div key={sub.id} className="fm-card overflow-hidden bg-white">
                        <div className="bg-light px-4 py-2 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2">
                          <div className="d-flex align-items-center gap-2">
                            <span className="fw-bold small">Plan #{sub.id}</span>
                            <span className="badge bg-success bg-opacity-10 text-success rounded-pill text-capitalize px-2 py-1">
                              <CheckCircle2 size={11} className="me-1" />
                              {sub.frequency}
                            </span>
                          </div>
                          <div className="d-flex align-items-center gap-3">
                            <span className="small text-muted d-inline-flex align-items-center gap-1">
                              <Calendar size={13} className="text-success" />
                              <span>Next: {sub.next_delivery_date}</span>
                            </span>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger rounded-pill px-3 py-1 d-inline-flex align-items-center gap-1 fw-semibold"
                              onClick={() => handleDelete(sub.id)}
                            >
                              <Trash2 size={13} />
                              <span>Cancel</span>
                            </button>
                          </div>
                        </div>

                        <div className="p-3">
                          <div className="d-flex flex-column gap-2">
                            {items.map((it, idx) => {
                              const prod = it.product_detail || {};
                              return (
                                <div key={it.id || idx} className="d-flex align-items-center gap-3">
                                  <img
                                    src={prod.image}
                                    alt={prod.name}
                                    className="rounded-2 bg-light p-1 flex-shrink-0"
                                    style={{ width: 46, height: 46, objectFit: "contain" }}
                                  />
                                  <div className="flex-grow-1 min-w-0">
                                    <div className="fw-semibold small text-truncate">
                                      {prod.name || `Product #${it.product}`}
                                    </div>
                                    <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                                      Qty: {it.quantity} × ₹{prod.price || 0} / {prod.unit_name || "unit"}
                                    </div>
                                  </div>
                                  <div className="fw-bold small text-dark flex-shrink-0">
                                    ₹{(Number(prod.price || 0) * (it.quantity || 1)).toFixed(2)}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="d-flex justify-content-between align-items-center pt-2 mt-2 border-top small">
                            <span className="text-muted">
                              {items.length} {items.length === 1 ? "item" : "items"} per {sub.frequency} cycle
                            </span>
                            <span className="fw-bold fs-6 text-success">
                              Total: ₹{Number(subTotal).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default Subscriptions;
