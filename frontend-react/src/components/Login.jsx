import React, { useContext, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import { Lock, ShieldCheck, ShoppingBag, Truck, User, Zap } from "lucide-react";
import axiosInstance from "./axiosInstance";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "./AuthProvider";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const navigate = useNavigate();
  const { setIsLoggedIn } = useContext(AuthContext);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    const nextErrors = {};

    if (!username.trim()) {
      nextErrors.username = "Username or email is required.";
    }
    if (!password) {
      nextErrors.password = "Password is required.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setLoading(true);
    setFieldErrors({});
    try {
      const response = await axiosInstance.post("/token/", {
        username: username.trim(),
        password,
      });
      localStorage.setItem("accessToken", response.data.access);
      localStorage.setItem("refreshToken", response.data.refresh);
      setIsLoggedIn(true);
      navigate("/dashboard");
    } catch {
      setError("Invalid username/email or password.");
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
              <span>Grocify Express</span>
            </div>
            <h3 className="fw-bold mb-1">Welcome Back</h3>
            <p className="text-muted small mb-0">
              Sign in to manage your basket &amp; track your orders
            </p>
          </div>

          {error && (
            <div className="alert alert-danger py-2 small text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} noValidate>
            <div className="mb-3">
              <label htmlFor="username" className="form-label small fw-semibold">
                Username or Email
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0 text-muted">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  className={`form-control border-start-0 ${fieldErrors.username ? "is-invalid" : ""}`}
                  id="username"
                  placeholder="Enter your username or email"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (fieldErrors.username) setFieldErrors((p) => ({ ...p, username: "" }));
                  }}
                />
                {fieldErrors.username && (
                  <div className="invalid-feedback">{fieldErrors.username}</div>
                )}
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="form-label small fw-semibold">
                Password
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0 text-muted">
                  <Lock size={16} />
                </span>
                <input
                  type="password"
                  className={`form-control border-start-0 ${fieldErrors.password ? "is-invalid" : ""}`}
                  id="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: "" }));
                  }}
                />
                {fieldErrors.password && (
                  <div className="invalid-feedback">{fieldErrors.password}</div>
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
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <div className="text-center mt-4">
            <small className="text-muted">
              Don&apos;t have an account?{" "}
              <Link to="/register" className="fw-bold text-success">
                Create Free Account
              </Link>
            </small>
          </div>

          <div className="d-flex justify-content-center gap-3 flex-wrap pt-4 mt-4 border-top text-muted" style={{ fontSize: "0.75rem" }}>
            <span className="d-inline-flex align-items-center gap-1">
              <Zap size={13} className="text-success" /> 15-Min Delivery
            </span>
            <span className="d-inline-flex align-items-center gap-1">
              <Truck size={13} className="text-success" /> Free Shipping
            </span>
            <span className="d-inline-flex align-items-center gap-1">
              <ShieldCheck size={13} className="text-success" /> Safe &amp; Private Login
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Login;
