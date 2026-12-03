import React, { useEffect, useState } from "react";
import { CheckCircle2, Phone, Save, ShieldCheck, User } from "lucide-react";
import axiosInstance from "./axiosInstance";
import { useToast } from "./ToastContext";

const Profile = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [profile, setProfile] = useState({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    phone: "",
  });

  useEffect(() => {
    axiosInstance
      .get("/profile/")
      .then((res) => {
        setProfile({
          username: res.data.username || "",
          email: res.data.email || "",
          first_name: res.data.first_name || "",
          last_name: res.data.last_name || "",
          phone: res.data.phone || "",
        });
      })
      .catch(() => {
        showToast("Failed to load profile.", "error");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [showToast]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    const cleanedPhone = profile.phone.replace(/[\s\-()]+/g, "").trim();
    const digits = cleanedPhone.startsWith("+") ? cleanedPhone.slice(1) : cleanedPhone;

    if (cleanedPhone && !/^\d{10,15}$/.test(digits)) {
      nextErrors.phone = "Enter a valid 10 to 15 digit phone number.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    try {
      const res = await axiosInstance.patch("/profile/", {
        first_name: profile.first_name.trim(),
        last_name: profile.last_name.trim(),
        phone: cleanedPhone,
      });
      setProfile((prev) => ({
        ...prev,
        first_name: res.data.first_name || "",
        last_name: res.data.last_name || "",
        phone: res.data.phone || "",
      }));
      showToast("Profile updated successfully!");
    } catch {
      showToast("Could not update profile.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success"></div>
      </div>
    );
  }

  return (
    <section className="fm-hero py-5" style={{ minHeight: "calc(100vh - 70px)" }}>
      <div className="container py-2" style={{ maxWidth: "560px" }}>
        <div className="fm-card p-4 p-md-5">
          <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom">
            <div className="fm-brand-icon" style={{ width: 50, height: 50 }}>
              <User size={22} />
            </div>
            <div>
              <h4 className="fw-bold mb-0">My Profile</h4>
              <span className="text-muted small">@{profile.username}</span>
            </div>
            <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2 ms-auto d-inline-flex align-items-center gap-1">
              <ShieldCheck size={14} /> Active
            </span>
          </div>

          <form onSubmit={handleSave} noValidate>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Username</label>
              <input
                type="text"
                className="form-control bg-light"
                value={profile.username}
                disabled
              />
            </div>

            {profile.email && (
              <div className="mb-3">
                <label className="form-label small fw-semibold">Email</label>
                <input
                  type="email"
                  className="form-control bg-light"
                  value={profile.email}
                  disabled
                />
              </div>
            )}

            <div className="row g-3 mb-3">
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">First Name</label>
                <input
                  type="text"
                  name="first_name"
                  className="form-control"
                  placeholder="First name"
                  value={profile.first_name}
                  onChange={handleChange}
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Last Name</label>
                <input
                  type="text"
                  name="last_name"
                  className="form-control"
                  placeholder="Last name"
                  value={profile.last_name}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label small fw-semibold">Phone Number</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0 text-muted">
                  <Phone size={15} />
                </span>
                <input
                  type="tel"
                  name="phone"
                  className={`form-control border-start-0 ${errors.phone ? "is-invalid" : ""}`}
                  placeholder="e.g. 9876543210"
                  value={profile.phone}
                  onChange={handleChange}
                />
                {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
              </div>
              <small className="text-muted" style={{ fontSize: "0.75rem" }}>
                Saved details auto-fill at checkout for faster ordering.
              </small>
            </div>

            <button
              type="submit"
              className="btn btn-fm-primary w-100 py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-2"
              disabled={saving}
            >
              {saving ? <CheckCircle2 size={17} /> : <Save size={17} />}
              <span>{saving ? "Saving..." : "Save Profile"}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Profile;
