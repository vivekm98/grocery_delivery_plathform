import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  MapPin,
  Package,
  Phone,
  Printer,
  ShoppingBag,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import axiosInstance from "./axiosInstance";
import Footer from "./Footer";
import { useToast } from "./ToastContext";

const ORDER_STEPS = [
  { key: "Pending", label: "Pending", icon: Clock },
  { key: "Processing", label: "Processing", icon: Package },
  { key: "Shipped", label: "Shipped", icon: Truck },
  { key: "Delivered", label: "Delivered", icon: CheckCircle2 },
];
const FILTER_TABS = ["All", "Pending", "Delivered", "Cancelled"];

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [activeFilter, setActiveFilter] = useState("All");
  const [receiptOrder, setReceiptOrder] = useState(null);
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axiosInstance.get("/orders/");
        setOrders(res.data || []);
      } catch (error) {
        console.error("Order Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    setCancellingId(orderId);
    try {
      const res = await axiosInstance.post(`/orders/${orderId}/cancel/`);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? res.data : o))
      );
      showToast(`Order #${orderId} cancelled and stock restored.`);
    } catch (err) {
      const msg = err.response?.data?.error || "Could not cancel order.";
      showToast(msg, "error");
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusMeta = (status) => {
    switch (status) {
      case "Pending":
        return {
          badge: "bg-warning bg-opacity-25 text-dark",
          icon: Clock,
        };
      case "Processing":
        return {
          badge: "bg-info bg-opacity-25 text-dark",
          icon: Package,
        };
      case "Shipped":
        return {
          badge: "bg-primary bg-opacity-10 text-primary",
          icon: Truck,
        };
      case "Delivered":
        return {
          badge: "bg-success bg-opacity-10 text-success",
          icon: CheckCircle2,
        };
      case "Cancelled":
        return {
          badge: "bg-danger bg-opacity-10 text-danger",
          icon: XCircle,
        };
      default:
        return {
          badge: "bg-secondary bg-opacity-10 text-secondary",
          icon: Package,
        };
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (activeFilter === "All") return true;
    return (order.status_name || "Pending") === activeFilter;
  });

  const activeCount = orders.filter((o) =>
    ["Pending", "Processing", "Shipped"].includes(o.status_name || "Pending")
  ).length;
  const deliveredCount = orders.filter(
    (o) => (o.status_name || "Pending") === "Delivered"
  ).length;

  if (loading) {
    return (
      <section className="fm-hero py-5" style={{ minHeight: "calc(100vh - 180px)" }}>
        <div className="container py-5 text-center">
          <div className="spinner-border text-success"></div>
          <p className="mt-2 text-muted small">Loading your orders...</p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="fm-hero py-5" style={{ minHeight: "calc(100vh - 180px)" }}>
        <div className="container">
          {/* TOP HERO HEADER */}
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <div className="fm-pill-badge mb-2">
                <Package size={14} />
                <span>Live Order Tracking</span>
              </div>
              <h2 className="fw-bold mb-1">My Orders</h2>
              <p className="text-muted small mb-0">
                Track live delivery progress, download receipts, or manage pending orders.
              </p>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2">
              {orders.length > 0 && (
                <>
                  <span className="badge bg-white text-dark border rounded-pill px-3 py-2">
                    Active: <strong className="text-success">{activeCount}</strong>
                  </span>
                  <span className="badge bg-white text-dark border rounded-pill px-3 py-2">
                    Delivered: <strong className="text-success">{deliveredCount}</strong>
                  </span>
                </>
              )}
              <button
                className="btn btn-fm-primary d-inline-flex align-items-center gap-2 px-4"
                onClick={() => navigate("/dashboard")}
              >
                <ShoppingBag size={17} />
                <span>Shop More</span>
              </button>
            </div>
          </div>

          {/* FILTER TABS */}
          {orders.length > 0 && (
            <div className="d-flex flex-wrap gap-2 mb-4">
              {FILTER_TABS.map((tab) => {
                const count =
                  tab === "All"
                    ? orders.length
                    : orders.filter((o) => (o.status_name || "Pending") === tab).length;
                const active = activeFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    className={`btn btn-sm rounded-pill px-3 py-2 fw-semibold ${
                      active ? "btn-fm-primary" : "bg-white border text-dark"
                    }`}
                    onClick={() => setActiveFilter(tab)}
                  >
                    {tab} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {orders.length === 0 ? (
            <div className="fm-card bg-white p-5 text-center">
              <div
                className="rounded-circle bg-success bg-opacity-10 text-success d-inline-flex align-items-center justify-content-center mb-3"
                style={{ width: 72, height: 72 }}
              >
                <Package size={34} />
              </div>
              <h4 className="fw-bold mb-2">No orders yet</h4>
              <p className="text-muted small mb-4">
                Looks like you haven&apos;t placed an order yet. Start adding fresh groceries!
              </p>
              <button
                className="btn btn-fm-primary px-4 py-2"
                onClick={() => navigate("/dashboard")}
              >
                Start Shopping
              </button>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="fm-card bg-white p-5 text-center">
              <Package size={40} className="text-muted mb-2" />
              <h6 className="fw-bold">No {activeFilter.toLowerCase()} orders</h6>
              <p className="text-muted small mb-0">
                Try switching the filter above to view your other orders.
              </p>
            </div>
          ) : (
            <div className="row g-4 align-items-start">
              {/* LEFT: ORDERS LIST */}
              <div className="col-lg-8">
                <div className="d-flex flex-column gap-4">
              {filteredOrders.map((order) => {
                const items = order.items || [];
                const orderTotal =
                  order.total_amount ??
                  items.reduce((sum, item) => sum + Number(item.price || 0), 0);
                const statusName = order.status_name || "Pending";
                const statusMeta = getStatusMeta(statusName);
                const StatusIcon = statusMeta.icon;
                const currentStepIdx = ORDER_STEPS.findIndex(
                  (s) => s.key === statusName
                );
                const isCancelled = statusName === "Cancelled";

                return (
                  <div key={order.id} className="fm-card bg-white overflow-hidden">
                    {/* ORDER HEADER */}
                    <div className="bg-light bg-opacity-75 px-3 px-md-4 py-3 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2">
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="rounded-circle bg-success bg-opacity-10 text-success d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{ width: 42, height: 42 }}
                        >
                          <ShoppingBag size={18} />
                        </div>
                        <div>
                          <div className="fw-bold text-dark">Order #{order.id}</div>
                          <span className="text-muted small d-inline-flex align-items-center gap-1">
                            <Calendar size={13} />
                            {new Date(order.created_at).toLocaleString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      </div>

                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <span
                          className={`badge rounded-pill px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1 ${statusMeta.badge}`}
                        >
                          <StatusIcon size={14} />
                          <span>{statusName}</span>
                        </span>
                        <button
                          type="button"
                          className="btn btn-sm bg-white border rounded-pill px-3 py-1 d-inline-flex align-items-center gap-1 fw-semibold"
                          onClick={() => setReceiptOrder(order)}
                        >
                          <FileText size={14} className="text-success" />
                          <span>Receipt</span>
                        </button>
                        {statusName === "Pending" && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger rounded-pill px-3 py-1 d-inline-flex align-items-center gap-1 fw-semibold"
                            disabled={cancellingId === order.id}
                            onClick={() => handleCancelOrder(order.id)}
                          >
                            <XCircle size={14} />
                            <span>
                              {cancellingId === order.id ? "Cancelling..." : "Cancel Order"}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* VISUAL 4-STEP PROGRESS TRACKER */}
                    {!isCancelled && currentStepIdx >= 0 && (
                      <div className="px-4 py-3 border-bottom bg-white">
                        <div className="row g-2 text-center align-items-center">
                          {ORDER_STEPS.map((step, idx) => {
                            const completed = idx <= currentStepIdx;
                            const isCurrent = idx === currentStepIdx;
                            const StepIcon = step.icon;
                            return (
                              <div key={step.key} className="col-3">
                                <div className="d-flex flex-column align-items-center">
                                  <div
                                    className={`rounded-circle d-inline-flex align-items-center justify-content-center mb-1 ${
                                      completed
                                        ? "bg-success text-white"
                                        : "bg-light text-muted border"
                                    }`}
                                    style={{
                                      width: 28,
                                      height: 28,
                                      boxShadow: isCurrent
                                        ? "0 0 0 4px rgba(5, 150, 105, 0.18)"
                                        : "none",
                                    }}
                                  >
                                    <StepIcon size={13} />
                                  </div>
                                  <div
                                    className="rounded-pill w-100 mb-1"
                                    style={{
                                      height: "4px",
                                      background: completed ? "var(--fm-primary)" : "#e2e8f0",
                                    }}
                                  />
                                  <span
                                    className={`small fw-semibold ${
                                      completed ? "text-success" : "text-muted"
                                    }`}
                                    style={{ fontSize: "0.75rem" }}
                                  >
                                    {step.label}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* ITEMS LIST */}
                    <div className="p-3 p-md-4">
                      <div className="d-flex flex-column gap-2 mb-3">
                        {items.map((item, idx) => (
                          <div
                            key={idx}
                            className="d-flex align-items-center gap-3 p-2 rounded-3 bg-light bg-opacity-50"
                            style={{ cursor: item.product ? "pointer" : "default" }}
                            onClick={() =>
                              item.product && navigate(`/product/${item.product}`)
                            }
                          >
                            <div
                              className="bg-white border rounded-3 p-1 flex-shrink-0 d-flex align-items-center justify-content-center"
                              style={{ width: 54, height: 54 }}
                            >
                              {item.product_image ? (
                                <img
                                  src={item.product_image}
                                  alt={item.product_name}
                                  className="h-100 w-100"
                                  style={{ objectFit: "contain" }}
                                />
                              ) : (
                                <Package size={20} className="text-muted" />
                              )}
                            </div>
                            <div className="flex-grow-1 min-w-0">
                              <div className="fw-semibold text-dark text-truncate">
                                {item.product_name || `Product #${item.product}`}
                              </div>
                              <span
                                className="badge bg-white text-muted border rounded-pill mt-1 fw-normal"
                                style={{ fontSize: "0.72rem" }}
                              >
                                Qty: {item.quantity} {item.unit_name || ""}
                              </span>
                            </div>
                            <div className="fw-bold text-dark flex-shrink-0">
                              ₹{Number(item.price || 0).toFixed(2)}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* ORDER FOOTER */}
                      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pt-3 border-top">
                        <div className="d-flex flex-wrap align-items-center gap-2 small text-muted w-100 w-md-auto">
                          <span className="d-inline-flex align-items-start gap-1 bg-light text-dark border rounded-3 px-3 py-2 fw-normal text-break">
                            <MapPin size={13} className="text-success flex-shrink-0 mt-1" />
                            <span>
                              {order.name ? `${order.name} — ` : ""}
                              {order.address}, {order.city}
                              {order.state ? `, ${order.state}` : ""}
                            </span>
                          </span>
                          {order.phone && (
                            <span className="badge bg-light text-dark border rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1 fw-normal">
                              <Phone size={12} className="text-success" />
                              <span>{order.phone}</span>
                            </span>
                          )}
                          <span className="badge bg-light text-dark border rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1 fw-normal">
                            <CreditCard size={12} className="text-success" />
                            <span>{order.payment_method || "Cash on Delivery"}</span>
                          </span>
                        </div>

                        <div className="text-end ms-auto">
                          <span className="text-muted small d-block">Total Paid</span>
                          <span className="fw-bold fs-4 text-success">
                            ₹{Number(orderTotal).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
                </div>
              </div>

              {/* RIGHT: STICKY SUMMARY & QUICK LINKS */}
              <div className="col-lg-4">
                <div className="fm-card bg-white p-4 position-sticky" style={{ top: "90px" }}>
                  <h5 className="fw-bold mb-3 pb-2 border-bottom">Orders Overview</h5>
                  <div className="d-flex flex-column gap-2 small mb-3">
                    <div className="d-flex justify-content-between text-muted">
                      <span>Total Orders</span>
                      <span className="fw-bold text-dark">{orders.length}</span>
                    </div>
                    <div className="d-flex justify-content-between text-muted">
                      <span>Active Deliveries</span>
                      <span className="fw-bold text-success">{activeCount}</span>
                    </div>
                    <div className="d-flex justify-content-between text-muted">
                      <span>Delivered</span>
                      <span className="fw-bold text-dark">{deliveredCount}</span>
                    </div>
                    <div className="d-flex justify-content-between text-muted">
                      <span>Total Spent</span>
                      <span className="fw-bold text-success">
                        ₹
                        {orders
                          .filter((o) => (o.status_name || "Pending") !== "Cancelled")
                          .reduce(
                            (sum, o) =>
                              sum +
                              Number(
                                o.total_amount ??
                                  (o.items || []).reduce((s, i) => s + Number(i.price || 0), 0)
                              ),
                            0
                          )
                          .toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="d-flex flex-column gap-2 pt-2 border-top">
                    <button
                      type="button"
                      className="btn btn-fm-primary w-100 py-2 d-inline-flex align-items-center justify-content-center gap-2"
                      onClick={() => navigate("/dashboard")}
                    >
                      <ShoppingBag size={16} />
                      <span>Browse More Groceries</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-fm-outline w-100 py-2"
                      onClick={() => navigate("/subscriptions")}
                    >
                      Manage Subscriptions
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRINTABLE ORDER RECEIPT MODAL */}
          {receiptOrder && (
            <div
              className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
              style={{ background: "rgba(15, 23, 42, 0.55)", zIndex: 1060 }}
            >
              <div
                className="fm-card bg-white p-4 p-md-5 w-100 shadow-lg"
                style={{ maxWidth: "600px", maxHeight: "90vh", overflowY: "auto" }}
              >
                <div className="d-flex justify-content-between align-items-start pb-3 mb-3 border-bottom">
                  <div>
                    <h5 className="fw-bold mb-0">Grocify Order Receipt</h5>
                    <small className="text-muted">grocifyservice@gmail.com • +91 93700 90497</small>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-light border rounded-circle p-2"
                    aria-label="Close receipt"
                    onClick={() => setReceiptOrder(null)}
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="row g-2 small mb-3 bg-light p-3 rounded-3">
                  <div className="col-6">
                    <div className="text-muted">Order ID</div>
                    <div className="fw-bold">#{receiptOrder.id}</div>
                  </div>
                  <div className="col-6 text-end">
                    <div className="text-muted">Date</div>
                    <div className="fw-semibold">
                      {new Date(receiptOrder.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                  <div className="col-6 mt-2">
                    <div className="text-muted">Customer</div>
                    <div className="fw-semibold">{receiptOrder.name || "Customer"}</div>
                    <div className="text-muted">
                      {receiptOrder.address}, {receiptOrder.city}
                      {receiptOrder.state ? `, ${receiptOrder.state}` : ""}
                    </div>
                  </div>
                  <div className="col-6 mt-2 text-end">
                    <div className="text-muted">Payment &amp; Status</div>
                    <div className="fw-semibold">
                      {receiptOrder.payment_method || "Cash on Delivery"}
                    </div>
                    <span className="badge bg-success bg-opacity-10 text-success mt-1">
                      {receiptOrder.status_name || "Pending"}
                    </span>
                  </div>
                </div>

                <div className="table-responsive mb-3">
                <table className="table table-sm align-middle mb-0">
                  <thead className="table-light small">
                    <tr>
                      <th>Item</th>
                      <th className="text-center">Qty</th>
                      <th className="text-end">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="small">
                    {(receiptOrder.items || []).map((item, idx) => (
                      <tr key={idx}>
                        <td className="fw-semibold">
                          {item.product_name || `Product #${item.product}`}
                        </td>
                        <td className="text-center text-muted">
                          {item.quantity} {item.unit_name || ""}
                        </td>
                        <td className="text-end fw-semibold">
                          ₹{Number(item.price || 0).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>

                <div className="border-top pt-3 small">
                  <div className="d-flex justify-content-between text-muted mb-1">
                    <span>Delivery Fee</span>
                    <span className="text-success fw-semibold">FREE</span>
                  </div>
                  <div className="d-flex justify-content-between align-items-center fw-bold fs-5 text-dark">
                    <span>Grand Total</span>
                    <span className="text-success">
                      ₹{Number(receiptOrder.total_amount ?? 0).toFixed(2)}
                    </span>
                  </div>
                </div>

                <p className="text-muted text-center mt-3 mb-3" style={{ fontSize: "0.75rem" }}>
                  Computer-generated order receipt • Thank you for shopping with Grocify!
                </p>

                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-fm-primary flex-grow-1 d-inline-flex align-items-center justify-content-center gap-2"
                    onClick={() => window.print()}
                  >
                    <Printer size={16} />
                    <span>Print / Save PDF</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-light border px-4"
                    onClick={() => setReceiptOrder(null)}
                  >
                    Close
                  </button>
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

export default OrderHistory;
