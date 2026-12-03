import React, { useState } from "react";
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
} from "lucide-react";
import { useToast } from "./ToastContext";
import Footer from "./Footer";

const FAQS = [
  {
    q: "How fast is Grocify delivery?",
    a: "We deliver fresh fruits, vegetables, dairy, and pantry essentials within 15–30 minutes across our active delivery zones between 6:00 AM and 11:00 PM daily.",
  },
  {
    q: "Can I cancel an order after placing it?",
    a: "Yes! While your order is in 'Pending' status, you can cancel it with one click from the My Orders page and your product stock is restored immediately.",
  },
  {
    q: "What payment methods are accepted?",
    a: "You can choose Cash on Delivery, UPI on Delivery (GPay / PhonePe / Paytm), or Demo Card at checkout — with zero hidden charges.",
  },
  {
    q: "What if an item is damaged or missing?",
    a: "Reach out to us via phone (+91 93700 90497), email (grocifyservice@gmail.com), or the support form on this page with your Order # and we will resolve it right away.",
  },
];

const Support = () => {
  const { showToast } = useToast();
  const [openFaq, setOpenFaq] = useState(0);
  const [submittedTicket, setSubmittedTicket] = useState("");
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: "",
    contact: "",
    topic: "Order & Delivery",
    message: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (form.name.trim().length < 2) {
      nextErrors.name = "Please enter your name (at least 2 characters).";
    }
    if (form.contact.trim().length < 5) {
      nextErrors.contact = "Please enter your email or 10-digit phone number.";
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = "Please describe your question (at least 10 characters).";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const ticketId = `GRC-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedTicket(ticketId);
    setForm({ name: "", contact: "", topic: "Order & Delivery", message: "" });
    showToast(`Support request ${ticketId} received!`);
  };

  return (
    <>
      <section className="fm-hero py-5">
      <div className="container" style={{ maxWidth: "1050px" }}>
        {/* HEADER */}
        <div className="text-center mb-5">
          <div className="fm-pill-badge mb-3">
            <HelpCircle size={14} />
            <span>Help &amp; Support</span>
          </div>
          <h2 className="fw-bold mb-2">How can we help you today?</h2>
          <p className="text-muted mx-auto" style={{ maxWidth: "560px" }}>
            Need help with an order, delivery timing, or your account? Reach our support team anytime.
          </p>
        </div>

        {/* CONTACT CARDS */}
        <div className="row g-3 mb-5">
          <div className="col-md-4">
            <div className="fm-card p-4 h-100 text-center">
              <div className="fm-brand-icon mx-auto mb-3" style={{ width: 46, height: 46 }}>
                <Phone size={20} />
              </div>
              <h6 className="fw-bold mb-1">Call Support</h6>
              <p className="text-muted small mb-2">Speak directly with our support desk</p>
              <a href="tel:+919370090497" className="fw-bold text-success small">
                +91 93700 90497
              </a>
            </div>
          </div>

          <div className="col-md-4">
            <div className="fm-card p-4 h-100 text-center">
              <div className="fm-brand-icon mx-auto mb-3" style={{ width: 46, height: 46 }}>
                <Mail size={20} />
              </div>
              <h6 className="fw-bold mb-1">Email Us</h6>
              <p className="text-muted small mb-2">We reply within a few hours</p>
              <a href="mailto:grocifyservice@gmail.com" className="fw-bold text-success small">
                grocifyservice@gmail.com
              </a>
            </div>
          </div>

          <div className="col-md-4">
            <div className="fm-card p-4 h-100 text-center">
              <div className="fm-brand-icon mx-auto mb-3" style={{ width: 46, height: 46 }}>
                <Clock size={20} />
              </div>
              <h6 className="fw-bold mb-1">Service Hours</h6>
              <p className="text-muted small mb-2">6:00 AM – 11:00 PM Daily</p>
              <span className="text-success fw-semibold small d-inline-flex align-items-center gap-1">
                <MapPin size={14} /> Maharashtra, India
              </span>
            </div>
          </div>
        </div>

        {/* CONTACT FORM + FAQ */}
        <div className="row g-4 align-items-start">
          <div className="col-lg-6">
            <div className="fm-card p-4">
              <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                <MessageSquare size={18} className="text-success" />
                <h5 className="fw-bold mb-0">Send a Message</h5>
              </div>

              {submittedTicket && (
                <div className="alert alert-success d-flex align-items-center gap-2 py-2 small">
                  <CheckCircle2 size={18} className="flex-shrink-0" />
                  <span>
                    Thanks! Your ticket <strong>{submittedTicket}</strong> has been logged. Our team will contact you soon.
                  </span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Your Name</label>
                  <input
                    type="text"
                    name="name"
                    className={`form-control ${errors.name ? "is-invalid" : ""}`}
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={handleChange}
                  />
                  {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Email or Phone</label>
                  <input
                    type="text"
                    name="contact"
                    className={`form-control ${errors.contact ? "is-invalid" : ""}`}
                    placeholder="e.g. +91 9876543210 or you@example.com"
                    value={form.contact}
                    onChange={handleChange}
                  />
                  {errors.contact && <div className="invalid-feedback">{errors.contact}</div>}
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Topic</label>
                  <select
                    name="topic"
                    className="form-select"
                    value={form.topic}
                    onChange={handleChange}
                  >
                    <option value="Order & Delivery">Order &amp; Delivery</option>
                    <option value="Cancellation & Stock">Cancellation &amp; Stock</option>
                    <option value="Account & Login">Account &amp; Login</option>
                    <option value="Feedback">Feedback &amp; Suggestions</option>
                  </select>
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold">Message</label>
                  <textarea
                    name="message"
                    rows={3}
                    className={`form-control ${errors.message ? "is-invalid" : ""}`}
                    placeholder="How can we help?"
                    value={form.message}
                    onChange={handleChange}
                  />
                  {errors.message && <div className="invalid-feedback">{errors.message}</div>}
                </div>

                <button type="submit" className="btn btn-fm-primary w-100 py-2 d-inline-flex align-items-center justify-content-center gap-2">
                  <Send size={16} />
                  <span>Submit Request</span>
                </button>
              </form>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="fm-card p-4">
              <h5 className="fw-bold mb-3 pb-2 border-bottom">Frequently Asked Questions</h5>
              <div className="d-flex flex-column gap-2">
                {FAQS.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={idx} className="border rounded-3 overflow-hidden bg-white">
                      <button
                        type="button"
                        className="w-100 text-start btn bg-light px-3 py-2 fw-semibold small d-flex justify-content-between align-items-center border-0 rounded-0"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      >
                        <span>{faq.q}</span>
                        <span className="text-success fs-6">{isOpen ? "−" : "+"}</span>
                      </button>
                      {isOpen && (
                        <div className="px-3 py-2 small text-muted bg-white border-top">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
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

export default Support;
