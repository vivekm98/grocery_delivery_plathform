import React from "react";
import { Lock, Mail, Phone, ShieldCheck } from "lucide-react";
import Footer from "./Footer";

const LegalInfo = () => {
  return (
    <>
      <section className="fm-hero py-5">
        <div className="container" style={{ maxWidth: "860px" }}>
          <div className="text-center mb-4">
            <div className="fm-pill-badge mb-3">
              <ShieldCheck size={14} />
              <span>Trust &amp; Legal</span>
            </div>
            <h2 className="fw-bold mb-2">Privacy Policy</h2>
            <p className="text-muted small mb-0">
              Last updated: December {new Date().getFullYear()} • Grocify Express Grocery Delivery
            </p>
          </div>

          <div className="fm-card p-4 p-md-5 bg-white d-flex flex-column gap-4">
            <div>
              <h5 className="fw-bold mb-2">1. Information We Collect</h5>
              <p className="text-muted small mb-0">
                When you create an account or place an order on Grocify, we collect only the details needed to fulfill your grocery delivery: your username, name, phone number, delivery address, and order history.
              </p>
            </div>

            <div>
              <h5 className="fw-bold mb-2">2. How We Use Your Data</h5>
              <ul className="text-muted small mb-0 d-flex flex-column gap-1">
                <li>To process, pack, and deliver your grocery orders to your doorstep.</li>
                <li>To manage your shopping cart, recurring subscriptions, and order cancellations.</li>
                <li>To respond to customer support requests and improve storefront reliability.</li>
              </ul>
            </div>

            <div>
              <h5 className="fw-bold mb-2 d-flex align-items-center gap-2">
                <Lock size={17} className="text-success" />
                <span>3. Security &amp; Authentication</span>
              </h5>
              <p className="text-muted small mb-0">
                Grocify uses industry-standard JWT authentication with rotating refresh tokens, password hashing, HTTPS transport encryption, and strict user-level access controls so only you can view your cart, profile, and orders.
              </p>
            </div>

            <div>
              <h5 className="fw-bold mb-2">4. Cancellations &amp; Refunds</h5>
              <p className="text-muted small mb-0">
                Orders in <strong>Pending</strong> status can be cancelled directly from your Order History page, automatically restoring product inventory.
              </p>
            </div>

            <div className="p-3 rounded-3 bg-light border">
              <h6 className="fw-bold mb-2">5. Contact &amp; Grievance Officer</h6>
              <p className="text-muted small mb-2">
                For any privacy questions or data removal requests, contact our support desk:
              </p>
              <div className="d-flex flex-wrap gap-3 small fw-semibold">
                <span className="d-inline-flex align-items-center gap-1 text-success">
                  <Mail size={14} /> grocifyservice@gmail.com
                </span>
                <span className="d-inline-flex align-items-center gap-1 text-success">
                  <Phone size={14} /> +91 93700 90497
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default LegalInfo;
