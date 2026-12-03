import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ShoppingBag } from "lucide-react";

const NotFound = () => {
  return (
    <section className="fm-hero py-5" style={{ minHeight: "calc(100vh - 70px)" }}>
      <div className="container py-5" style={{ maxWidth: "520px" }}>
        <div className="fm-card p-5 text-center">
          <div className="fm-brand-icon mx-auto mb-3" style={{ width: 56, height: 56 }}>
            <ShoppingBag size={24} />
          </div>
          <h1 className="fw-bold text-success mb-1">404</h1>
          <h4 className="fw-bold mb-2">Page Not Found</h4>
          <p className="text-muted small mb-4">
            The aisle you&apos;re looking for doesn&apos;t exist. Let&apos;s get you back to fresh groceries.
          </p>
          <div className="d-flex justify-content-center gap-2 flex-wrap">
            <Link to="/" className="btn btn-fm-primary px-4 d-inline-flex align-items-center gap-2">
              <ArrowLeft size={16} />
              <span>Back Home</span>
            </Link>
            <Link to="/dashboard" className="btn btn-fm-outline px-4">
              Browse Shop
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NotFound;
