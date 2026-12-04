import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  ChefHat,
  Clock,
  HeartHandshake,
  Leaf,
  Repeat,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import Footer from "./Footer";

const PILLARS = [
  {
    icon: Leaf,
    title: "100% Farm-Fresh Produce",
    desc: "Handpicked seasonal fruits, organic vegetables, dairy, and pantry essentials sourced fresh every morning.",
  },
  {
    icon: Truck,
    title: "15-Minute Express Delivery",
    desc: "Fast, reliable doorstep delivery across India with zero hidden delivery charges on every order.",
  },
  {
    icon: Sparkles,
    title: "AI Recipe & Cart Assistant",
    desc: "Ask our smart kitchen assistant for any recipe and add all matching ingredients straight to your basket.",
  },
  {
    icon: Repeat,
    title: "Smart Multi-Product Subscriptions",
    desc: "Bundle your daily milk, bread, veggies, and staples into effortless weekly or monthly auto-deliveries.",
  },
];

const STATS = [
  { value: "109+", label: "Curated Groceries" },
  { value: "7", label: "Fresh Categories" },
  { value: "15 Min", label: "Express Delivery" },
  { value: "100%", label: "Quality Checked" },
];

const AboutUs = () => {
  const navigate = useNavigate();

  return (
    <>
      <section className="fm-hero py-5" style={{ minHeight: "calc(100vh - 180px)" }}>
        <div className="container">
          {/* HERO HEADER */}
          <div className="text-center mx-auto mb-5" style={{ maxWidth: "720px" }}>
            <div className="fm-pill-badge mb-3">
              <HeartHandshake size={14} />
              <span>About Grocify</span>
            </div>
            <h1 className="fw-bold mb-3" style={{ fontSize: "clamp(1.9rem, 4vw, 2.8rem)" }}>
              Fresh Groceries, Smarter Cooking, <span className="text-success">Better Living</span>
            </h1>
            <p className="text-muted mb-4">
              Grocify was built with one simple promise: make everyday grocery shopping faster, fresher, and smarter—from farm-fresh produce and spices to AI-assisted recipes delivered to your doorstep.
            </p>
            <div className="d-flex justify-content-center gap-3 flex-wrap">
              <button
                type="button"
                className="btn btn-fm-primary px-4 py-2 d-inline-flex align-items-center gap-2"
                onClick={() => navigate("/dashboard")}
              >
                <span>Start Shopping</span>
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="btn btn-fm-outline px-4 py-2 d-inline-flex align-items-center gap-2"
                onClick={() => navigate("/contact")}
              >
                <span>Contact Us</span>
              </button>
            </div>
          </div>

          {/* STATS BAR */}
          <div className="fm-card bg-white p-4 mb-5">
            <div className="row g-3 text-center">
              {STATS.map((stat) => (
                <div key={stat.label} className="col-6 col-md-3">
                  <div className="fw-bold fs-3 text-success">{stat.value}</div>
                  <div className="text-muted small fw-semibold">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 4 CORE PILLARS */}
          <div className="row g-4 mb-5">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="col-md-6">
                  <div className="fm-card fm-card-hover bg-white p-4 h-100 d-flex gap-3 align-items-start">
                    <div
                      className="rounded-3 bg-success bg-opacity-10 text-success d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: 46, height: 46 }}
                    >
                      <Icon size={22} />
                    </div>
                    <div>
                      <h5 className="fw-bold mb-1">{item.title}</h5>
                      <p className="text-muted small mb-0">{item.desc}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* STORY + PROMISE CARD */}
          <div className="fm-card bg-white p-4 p-md-5">
            <div className="row g-4 align-items-center">
              <div className="col-lg-7">
                <div className="d-inline-flex align-items-center gap-2 text-success fw-bold small text-uppercase mb-2">
                  <Award size={16} />
                  <span>Our Commitment</span>
                </div>
                <h3 className="fw-bold mb-3">Built for Everyday Kitchens Across India</h3>
                <p className="text-muted small mb-3">
                  Whether you&apos;re brewing morning masala chai, cooking a family Sunday curry, or stocking up on weekly fruits and dairy, Grocify brings live stock availability, honest pricing, and instant recipe planning together in one place.
                </p>
                <div className="d-flex flex-wrap gap-3 small fw-semibold text-dark">
                  <span className="d-inline-flex align-items-center gap-1">
                    <ShieldCheck size={16} className="text-success" /> Secure Checkout
                  </span>
                  <span className="d-inline-flex align-items-center gap-1">
                    <Clock size={16} className="text-success" /> Easy Cancel While Pending
                  </span>
                  <span className="d-inline-flex align-items-center gap-1">
                    <ChefHat size={16} className="text-success" /> Personal Recipe Book
                  </span>
                </div>
              </div>

              <div className="col-lg-5 text-lg-end">
                <div className="p-4 rounded-4 bg-success bg-opacity-10 text-start">
                  <h6 className="fw-bold text-success mb-2">Need help or have feedback?</h6>
                  <p className="text-muted small mb-3">
                    Our support team is available Monday through Sunday, 6:00 AM – 11:00 PM.
                  </p>
                  <button
                    type="button"
                    className="btn btn-fm-primary btn-sm px-4 py-2"
                    onClick={() => navigate("/support")}
                  >
                    Visit Help &amp; Support
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default AboutUs;
