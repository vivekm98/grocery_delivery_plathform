import React, { useEffect, useState } from "react";
import { Calendar, Plus, Repeat, Trash2 } from "lucide-react";
import axiosInstance from "./axiosInstance";
import { useToast } from "./ToastContext";

const Subscriptions = () => {
  const { showToast } = useToast();
  const [subscriptions, setSubscriptions] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const defaultNextDate = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const [productId, setProductId] = useState("");
  const [frequency, setFrequency] = useState("weekly");
  const [nextDate, setNextDate] = useState(defaultNextDate);

  useEffect(() => {
    Promise.all([
      axiosInstance.get("/subscription/"),
      axiosInstance.get("/products/?page=1"),
    ])
      .then(([subRes, prodRes]) => {
        setSubscriptions(subRes.data || []);
        const items = Array.isArray(prodRes.data)
          ? prodRes.data
          : prodRes.data?.results || [];
        setProducts(items);
        if (items.length > 0) {
          setProductId(String(items[0].id));
        }
      })
      .catch(() => {
        showToast("Failed to load subscriptions.", "error");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [showToast]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!productId || !nextDate) {
      showToast("Please select a product and delivery date.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await axiosInstance.post("/subscription/", {
        product: Number(productId),
        frequency,
        next_delivery_date: nextDate,
      });
      setSubscriptions((prev) => [res.data, ...prev]);
      showToast("Auto-delivery subscription scheduled!");
    } catch (err) {
      const msg = err.response?.data?.next_delivery_date?.[0] || "Could not create subscription.";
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
      </div>
    );
  }

  return (
    <section className="fm-hero py-5" style={{ minHeight: "calc(100vh - 70px)" }}>
      <div className="container" style={{ maxWidth: "980px" }}>
        <div className="mb-4">
          <div className="fm-pill-badge mb-2">
            <Repeat size={14} />
            <span>Auto-Delivery Plans</span>
          </div>
          <h3 className="fw-bold mb-1">Grocery Subscriptions</h3>
          <p className="text-muted small mb-0">
            Schedule weekly or monthly deliveries for your everyday essentials.
          </p>
        </div>

        <div className="row g-4 align-items-start">
          {/* NEW SUBSCRIPTION FORM */}
          <div className="col-lg-5">
            <div className="fm-card p-4">
              <h5 className="fw-bold mb-3 pb-2 border-bottom">New Auto-Delivery</h5>
              <form onSubmit={handleCreate}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Select Product</label>
                  <select
                    className="form-select"
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    required
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — ₹{p.price} / {p.unit_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Frequency</label>
                  <select
                    className="form-select"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>

                <div className="mb-4">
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
                  disabled={submitting || products.length === 0}
                >
                  <Plus size={16} />
                  <span>{submitting ? "Scheduling..." : "Start Subscription"}</span>
                </button>
              </form>
            </div>
          </div>

          {/* ACTIVE SUBSCRIPTIONS LIST */}
          <div className="col-lg-7">
            {subscriptions.length === 0 ? (
              <div className="fm-card p-5 text-center">
                <Repeat size={40} className="text-muted mb-2" />
                <h6 className="fw-bold">No active subscriptions yet</h6>
                <p className="text-muted small mb-0">
                  Schedule milk, bread, fruits, or staples on the left to never run out!
                </p>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {subscriptions.map((sub) => {
                  const prod = sub.product_detail || {};
                  return (
                    <div key={sub.id} className="fm-card p-3 d-flex align-items-center gap-3">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="rounded-3 bg-light p-1 flex-shrink-0"
                        style={{ width: 64, height: 64, objectFit: "contain" }}
                      />
                      <div className="flex-grow-1 min-w-0">
                        <div className="d-flex align-items-center gap-2">
                          <h6 className="fw-bold mb-0 text-truncate">{prod.name || `Product #${sub.product}`}</h6>
                          <span className="badge bg-success bg-opacity-10 text-success rounded-pill text-capitalize">
                            {sub.frequency}
                          </span>
                        </div>
                        <div className="text-muted small mt-1 d-inline-flex align-items-center gap-1">
                          <Calendar size={13} className="text-success" />
                          <span>Next delivery: {sub.next_delivery_date}</span>
                        </div>
                        {prod.price && (
                          <div className="fw-bold text-success small mt-1">
                            ₹{prod.price} / {prod.unit_name}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger rounded-circle p-2 flex-shrink-0"
                        title="Cancel subscription"
                        onClick={() => handleDelete(sub.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Subscriptions;
