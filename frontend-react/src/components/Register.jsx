import React, { useState } from "react";
import axiosInstance from "./axiosInstance";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, Leaf, Lock, ShieldCheck, ShoppingBag, User, Zap } from "lucide-react";

const Register = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegistration = async (e) => {
    e.preventDefault();
    setError({});

    const trimmedUsername = username.trim();
    const nextErrors = {};
    if (!trimmedUsername) {
      nextErrors.username = "Username is required.";
    } else if (trimmedUsername.length < 3) {
      nextErrors.username = "Username must be at least 3 characters.";
    } else if (!/^[a-zA-Z0-9_.-]+$/.test(trimmedUsername)) {
      nextErrors.username = "Use only letters, numbers, underscores, dots, or hyphens.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setError(nextErrors);
      return;
    }

    setLoading(true);
    try {
      await axiosInstance.post("/register/", {
        username: trimmedUsername,
        password,
      });
      setError({});
      setSuccess(true);
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err.response?.data || { detail: "Registration failed. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="fm-hero py-5" style={{ minHeight: "calc(100vh - 70px)" }}>
      <div className="container py-3" style={{ maxWidth: "460px" }}>
        <div className="fm-card p-4 p-md-5">
          {/* BRAND HEADER */}
          <div className="text-center mb-4">
            <div className="fm-pill-badge mb-3">
              <ShoppingBag size={14} />
              <span>Free Account</span>
            </div>
            <h3 className="fw-bold mb-1">Create Account</h3>
            <p className="text-muted small mb-0">
              Quick 30-second signup with username &amp; password
            </p>
          </div>

          {success && (
            <div className="alert alert-success d-flex align-items-center justify-content-center gap-2 py-2 small">
              <CheckCircle2 size={18} />
              <span>Account created! Redirecting to login...</span>
            </div>
          )}

          {error.detail && (
            <div className="alert alert-danger py-2 small text-center">
              {error.detail}
            </div>
          )}

          <form onSubmit={handleRegistration} noValidate>
            <div className="mb-3">
              <label htmlFor="username" className="form-label small fw-semibold">
                Username
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0 text-muted">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  className={`form-control border-start-0 ${error.username ? "is-invalid" : ""}`}
                  id="username"
                  placeholder="Choose a username (min 3 chars)"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (error.username) setError((p) => ({ ...p, username: "" }));
                  }}
                />
                {error.username && (
                  <div className="invalid-feedback">{error.username}</div>
                )}
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="form-label small fw-semibold">
                Create Password
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0 text-muted">
                  <Lock size={16} />
                </span>
                <input
                  type="password"
                  className={`form-control border-start-0 ${error.password ? "is-invalid" : ""}`}
                  id="password"
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error.password) setError((p) => ({ ...p, password: "" }));
                  }}
                />
                {error.password && (
                  <div className="invalid-feedback">{error.password}</div>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-fm-primary w-100 py-3 fw-semibold"
              disabled={loading}
            >
              {loading ? (
                <>
                  <FontAwesomeIcon icon={faSpinner} spin className="me-2" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="text-center mt-4">
            <small className="text-muted">
              Already have an account?{" "}
              <Link to="/login" className="fw-bold text-success">
                Sign In
              </Link>
            </small>
          </div>

          <div className="d-flex justify-content-center gap-3 flex-wrap pt-4 mt-4 border-top text-muted" style={{ fontSize: "0.75rem" }}>
            <span className="d-inline-flex align-items-center gap-1">
              <Zap size={13} className="text-success" /> 15-Min Delivery
            </span>
            <span className="d-inline-flex align-items-center gap-1">
              <Leaf size={13} className="text-success" /> 100% Farm Fresh
            </span>
            <span className="d-inline-flex align-items-center gap-1">
              <ShieldCheck size={13} className="text-success" /> Safe &amp; Private Account
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Register;
