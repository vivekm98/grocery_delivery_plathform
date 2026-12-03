import React, { useState } from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
} from "lucide-react";
import Footer from "./Footer";
import { useToast } from "./ToastContext";

const ContactUs = () => {
  const { showToast } = useToast();
  const [submittedRef, setSubmittedRef] = useState("");
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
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
      nextErrors.name = "Please enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    const digits = form.phone.replace(/[\s\-()+]+/g, "");
    if (digits && !/^\d{10,15}$/.test(digits)) {
      nextErrors.phone = "Enter a valid 10 to 15 digit phone number.";
    }
    if (form.subject.trim().length < 3) {
      nextErrors.subject = "Please enter a subject.";
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = "Please enter a message (at least 10 characters).";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const refId = `MSG-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(refId);
    setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    showToast(`Message ${refId} sent to Grocify!`);
  };

  return (
    <>
      <section className="fm-hero py-5">
        <div className="container" style={{ maxWidth: "1050px" }}>
          <div className="text-center mb-5">
            <div className="fm-pill-badge mb-3">
              <Mail size={14} />
              <span>Get In Touch</span>
            </div>
            <h2 className="fw-bold mb-2">Contact Grocify</h2>
            <p className="text-muted mx-auto" style={{ maxWidth: "560px" }}>
              Questions about bulk orders, local farm partnerships, or feedback? We&apos;d love to hear from you.
            </p>
          </div>

          <div className="row g-4 align-items-start">
            {/* LEFT: OFFICE & DIRECT CHANNELS */}
            <div className="col-lg-5 d-flex flex-column gap-3">
              <div className="fm-card p-4 bg-white">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="fm-brand-icon" style={{ width: 44, height: 44 }}>
                    <Building2 size={20} />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-0">Grocify Operations Hub</h6>
                    <small className="text-muted">Express Grocery Fulfillment</small>
                  </div>
                </div>
                <ul className="list-unstyled d-flex flex-column gap-2 small text-muted mb-0">
                  <li className="d-flex align-items-center gap-2">
                    <MapPin size={15} className="text-success flex-shrink-0" />
                    <span>Maharashtra, India</span>
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <Phone size={15} className="text-success flex-shrink-0" />
                    <a href="tel:+919370090497" className="text-dark fw-semibold">
                      +91 93700 90497
                    </a>
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <Mail size={15} className="text-success flex-shrink-0" />
                    <a href="mailto:grocifyservice@gmail.com" className="text-dark fw-semibold">
                      grocifyservice@gmail.com
                    </a>
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <Clock size={15} className="text-success flex-shrink-0" />
                    <span>Mon – Sun: 6:00 AM – 11:00 PM IST</span>
                  </li>
                </ul>
              </div>

              <div className="fm-card p-4 bg-white">
                <h6 className="fw-bold mb-2">Department Desks</h6>
                <div className="small text-muted d-flex flex-column gap-2">
                  <div>
                    <strong className="text-dark">Customer Care:</strong> Order tracking, cancellations &amp; delivery updates.
                  </div>
                  <div>
                    <strong className="text-dark">Farm &amp; Vendor Partnerships:</strong> Supply fresh fruits, dairy, or organic produce to Grocify.
                  </div>
                  <div>
                    <strong className="text-dark">Grievance &amp; Privacy:</strong> Handled within 24–48 business hours.
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: CONTACT FORM */}
            <div className="col-lg-7">
              <div className="fm-card p-4 p-md-5 bg-white">
                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                  <MessageSquare size={18} className="text-success" />
                  <h5 className="fw-bold mb-0">Send Us a Message</h5>
                </div>

                {submittedRef && (
                  <div className="alert alert-success d-flex align-items-center gap-2 py-2 small">
                    <CheckCircle2 size={18} className="flex-shrink-0" />
                    <span>
                      Thank you! Reference <strong>{submittedRef}</strong> has been received. We&apos;ll reply shortly.
                    </span>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Full Name</label>
                      <input
                        type="text"
                        name="name"
                        className={`form-control ${errors.name ? "is-invalid" : ""}`}
                        placeholder="Your name"
                        value={form.name}
                        onChange={handleChange}
                      />
                      {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Email Address</label>
                      <input
                        type="email"
                        name="email"
                        className={`form-control ${errors.email ? "is-invalid" : ""}`}
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={handleChange}
                      />
                      {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Phone (Optional)</label>
                      <input
                        type="tel"
                        name="phone"
                        className={`form-control ${errors.phone ? "is-invalid" : ""}`}
                        placeholder="9876543210"
                        value={form.phone}
                        onChange={handleChange}
                      />
                      {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Subject</label>
                      <input
                        type="text"
                        name="subject"
                        className={`form-control ${errors.subject ? "is-invalid" : ""}`}
                        placeholder="e.g. Delivery Inquiry"
                        value={form.subject}
                        onChange={handleChange}
                      />
                      {errors.subject && <div className="invalid-feedback">{errors.subject}</div>}
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Message</label>
                      <textarea
                        name="message"
                        rows={4}
                        className={`form-control ${errors.message ? "is-invalid" : ""}`}
                        placeholder="Write your message..."
                        value={form.message}
                        onChange={handleChange}
                      />
                      {errors.message && <div className="invalid-feedback">{errors.message}</div>}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-fm-primary w-100 py-2 mt-4 fw-semibold d-inline-flex align-items-center justify-content-center gap-2"
                  >
                    <Send size={16} />
                    <span>Send Message</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default ContactUs;
