import React from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, MapPin, Mail, Phone } from "lucide-react";

const Footer = () => {
  return (
    <footer className="fm-footer mt-5 pt-5 pb-4">
      <div className="container">
        <div className="row g-4 pb-4 border-bottom border-light border-opacity-25">
          {/* Brand */}
          <div className="col-lg-3 col-md-6">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="fm-brand-icon">
                <ShoppingBag size={18} />
              </span>
              <div>
                <div className="fw-bold text-white fs-5" style={{ lineHeight: 1 }}>
                  Grocify
                </div>
                <div className="text-white-50" style={{ fontSize: "0.7rem" }}>
                  Fresh. Quality. Everyday.
                </div>
              </div>
            </div>
            <p className="small opacity-75 mb-0" style={{ maxWidth: "280px" }}>
              Your one-stop shop for farm-fresh groceries, organic produce, and daily household essentials delivered in minutes.
            </p>
          </div>

          {/* Quick Links */}
          <div className="col-lg-2 col-md-6">
            <h6 className="text-white fw-bold small text-uppercase mb-3">Quick Links</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/dashboard">Shop Now</Link></li>
              <li><Link to="/subscriptions">Subscriptions</Link></li>
              <li><Link to="/recipes">My Recipes</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="col-lg-2 col-md-6">
            <h6 className="text-white fw-bold small text-uppercase mb-3">Customer Service</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li><Link to="/profile">My Account</Link></li>
              <li><Link to="/orders">Order Tracking</Link></li>
              <li><Link to="/cart">My Cart</Link></li>
              <li><Link to="/support">Help &amp; FAQs</Link></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="col-lg-3 col-md-6">
            <h6 className="text-white fw-bold small text-uppercase mb-3">Contact Us</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small opacity-75">
              <li className="d-flex align-items-center gap-2">
                <MapPin size={15} className="flex-shrink-0" /> Delivering Across India
              </li>
              <li className="d-flex align-items-center gap-2">
                <Phone size={15} className="flex-shrink-0" /> +91 93700 90497
              </li>
              <li className="d-flex align-items-center gap-2">
                <Mail size={15} className="flex-shrink-0" /> grocifyservice@gmail.com
              </li>
            </ul>
          </div>

          {/* Payment Options */}
          <div className="col-lg-2 col-md-6">
            <h6 className="text-white fw-bold small text-uppercase mb-3">We Accept</h6>
            <div className="d-flex flex-wrap gap-2">
              {["COD", "UPI", "GPay", "PhonePe", "Card"].map((badge) => (
                <span
                  key={badge}
                  className="badge bg-white text-dark fw-semibold px-2 py-1"
                  style={{ fontSize: "0.72rem" }}
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-4 d-flex flex-column flex-sm-row justify-content-between align-items-center small opacity-75">
          <span>© {new Date().getFullYear()} Grocify. All rights reserved.</span>
          <span className="mt-2 mt-sm-0">Built with React &amp; Django REST Framework</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
