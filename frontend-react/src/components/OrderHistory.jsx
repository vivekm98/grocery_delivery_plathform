import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";
import axiosInstance from "./axiosInstance";
import { useToast } from "./ToastContext";

const ORDER_STEPS = ["Pending", "Processing", "Shipped", "Delivered"];
const FILTER_TABS = ["All", "Pending", "Delivered", "Cancelled"];

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [activeFilter, setActiveFilter] = useState("All");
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

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success"></div>
        <p className="mt-2 text-muted">Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="container py-5" style={{ maxWidth: "960px" }}>
      {/* HEADER */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <span className="text-success fw-bold small text-uppercase">Order Tracking</span>
          <h3 className="fw-bold mb-0 mt-1">My Orders</h3>
        </div>

        <button
          className="btn btn-fm-primary d-inline-flex align-items-center gap-2 px-4"
          onClick={() => navigate("/dashboard")}
        >
          <ShoppingBag size={17} />
          <span>Shop More</span>
        </button>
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
                  active ? "btn-fm-primary" : "btn-light border text-dark"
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
        <div className="fm-card p-5 text-center">
          <div
            className="rounded-circle bg-success bg-opacity-10 text-success d-inline-flex align-items-center justify-content-center mb-3"
            style={{ width: 68, height: 68 }}
          >
            <Package size={32} />
          </div>
          <h5 className="fw-bold">No orders yet</h5>
          <p className="text-muted small mb-4">
            Looks like you haven&apos;t placed an order yet. Start adding fresh groceries!
          </p>
          <button
            className="btn btn-fm-primary px-4"
            onClick={() => navigate("/dashboard")}
          >
            Start Shopping
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="fm-card p-5 text-center">
          <Package size={40} className="text-muted mb-2" />
          <h6 className="fw-bold">No {activeFilter.toLowerCase()} orders</h6>
          <p className="text-muted small mb-0">Try switching the filter above to view your other orders.</p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-4">
          {filteredOrders.map((order) => {
            const items = order.items || [];
            const orderTotal =
              order.total_amount ??
              items.reduce((sum, item) => sum + Number(item.price || 0), 0);
            const statusName = order.status_name || "Pending";
            const statusMeta = getStatusMeta(statusName);
            const StatusIcon = statusMeta.icon;
            const currentStepIdx = ORDER_STEPS.indexOf(statusName);
            const isCancelled = statusName === "Cancelled";

            return (
              <div key={order.id} className="fm-card overflow-hidden">
                {/* ORDER HEADER */}
                <div className="bg-light px-4 py-3 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <div className="d-flex flex-wrap align-items-center gap-3">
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

                  <div className="d-flex align-items-center gap-2">
                    <span
                      className={`badge rounded-pill px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1 ${statusMeta.badge}`}
                    >
                      <StatusIcon size={14} />
                      <span>{statusName}</span>
                    </span>
                    {statusName === "Pending" && (
                      <button
                        className="btn btn-sm btn-outline-danger rounded-pill px-3 py-1 d-inline-flex align-items-center gap-1 fw-semibold"
                        disabled={cancellingId === order.id}
                        onClick={() => handleCancelOrder(order.id)}
                      >
                        <XCircle size={14} />
                        <span>{cancellingId === order.id ? "Cancelling..." : "Cancel Order"}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* PROGRESS STEPPER */}
                {!isCancelled && currentStepIdx >= 0 && (
                  <div className="px-4 pt-3 pb-2 border-bottom bg-white">
                    <div className="row g-2 text-center">
                      {ORDER_STEPS.map((step, idx) => {
                        const completed = idx <= currentStepIdx;
                        return (
                          <div key={step} className="col-3">
                            <div
                              className="rounded-pill mb-1"
                              style={{
                                height: "5px",
                                background: completed ? "var(--fm-primary)" : "#e2e8f0",
                              }}
                            />
                            <span
                              className={`small fw-semibold ${
                                completed ? "text-success" : "text-muted"
                              }`}
                              style={{ fontSize: "0.75rem" }}
                            >
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ITEMS LIST */}
                <div className="p-4">
                  <div className="d-flex flex-column gap-3 mb-3">
                    {items.map((item, idx) => (
                      <div key={idx} className="d-flex align-items-center gap-3">
                        <div
                          className="bg-light rounded-3 p-1 flex-shrink-0 d-flex align-items-center justify-content-center"
                          style={{ width: 52, height: 52 }}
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
                          <div className="text-muted small">
                            Qty: {item.quantity} {item.unit_name || ""}
                          </div>
                        </div>
                        <div className="fw-bold text-dark flex-shrink-0">
                          ₹{Number(item.price || 0).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* ORDER FOOTER */}
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pt-3 border-top">
                    <div className="d-flex flex-wrap align-items-center gap-3 small text-muted">
                      <span className="d-inline-flex align-items-center gap-1">
                        <MapPin size={14} className="text-success flex-shrink-0" />
                        <span>
                          {order.name ? `${order.name} — ` : ""}
                          {order.address}, {order.city}
                          {order.state ? `, ${order.state}` : ""}
                        </span>
                      </span>
                      {order.phone && (
                        <span className="d-inline-flex align-items-center gap-1">
                          <Phone size={13} className="text-success" />
                          <span>{order.phone}</span>
                        </span>
                      )}
                      <span className="badge bg-light text-dark border rounded-pill px-2 py-1 d-inline-flex align-items-center gap-1 fw-normal">
                        <CreditCard size={12} className="text-success" />
                        <span>{order.payment_method || "Cash on Delivery"}</span>
                      </span>
                    </div>

                    <div className="text-end ms-auto">
                      <span className="text-muted small d-block">Total Paid</span>
                      <span className="fw-bold fs-5 text-success">
                        ₹{Number(orderTotal).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
