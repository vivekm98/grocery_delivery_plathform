import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  X,
} from "lucide-react";

const UPI_APPS = [
  { id: "gpay", name: "GPay", suffix: "@okicici", color: "#1a73e8" },
  { id: "phonepe", name: "PhonePe", suffix: "@ybl", color: "#5f259f" },
  { id: "paytm", name: "Paytm", suffix: "@paytm", color: "#00baf2" },
  { id: "bhim", name: "BHIM", suffix: "@upi", color: "#ff6f00" },
];

const UpiAppIcon = ({ id }) => {
  if (id === "gpay") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
        <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1C3.3 21.4 7.4 24 12 24z" />
        <path fill="#FBBC05" d="M5.3 14.3c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3V6.6H1.3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l4-3.1z" />
        <path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5C18 1.2 15.2 0 12 0 7.4 0 3.3 2.6 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
      </svg>
    );
  }
  if (id === "phonepe") {
    return (
      <span
        className="rounded-circle text-white fw-bold d-inline-flex align-items-center justify-content-center"
        style={{ width: 17, height: 17, background: "#5f259f", fontSize: "0.6rem" }}
      >
        Pe
      </span>
    );
  }
  if (id === "paytm") {
    return (
      <span
        className="rounded-circle text-white fw-bold d-inline-flex align-items-center justify-content-center"
        style={{ width: 17, height: 17, background: "#00baf2", fontSize: "0.58rem" }}
      >
        P
      </span>
    );
  }
  return (
    <span
      className="rounded-circle text-white fw-bold d-inline-flex align-items-center justify-content-center"
      style={{ width: 17, height: 17, background: "#ff6f00", fontSize: "0.6rem" }}
    >
      B
    </span>
  );
};

const passesLuhn = (digits) => {
  if (!/^\d{13,19}$/.test(digits)) return false;
  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = parseInt(digits[i], 10);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
};

const detectCardBrand = (digits) => {
  if (digits.startsWith("4")) return "VISA";
  if (/^5[1-5]/.test(digits)) return "Mastercard";
  if (/^(60|65|81|82)/.test(digits)) return "RuPay";
  return "Card";
};

const formatCardNumber = (val) =>
  val
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();

const formatExpiry = (val) => {
  const digits = val.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
};

const RazorpayTestModal = ({
  amount,
  customerName,
  customerPhone,
  initialMethod,
  onSuccess,
  onClose,
}) => {
  const [tab, setTab] = useState(initialMethod === "Card" ? "Card" : "UPI");
  const [selectedUpiApp, setSelectedUpiApp] = useState("gpay");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardHolder, setCardHolder] = useState(customerName || "");
  const [errors, setErrors] = useState({});

  const [stage, setStage] = useState("form"); // form | processing | success | failed
  const [txnId, setTxnId] = useState("");

  const cardDigits = cardNumber.replace(/\D/g, "");
  const cardBrand = detectCardBrand(cardDigits);

  const validatePayment = () => {
    const errs = {};
    if (tab === "UPI") {
      const cleaned = upiId.trim();
      if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(cleaned)) {
        errs.upiId = "Enter a valid UPI ID (e.g. name@okicici or success@razorpay).";
      }
    } else {
      if (!passesLuhn(cardDigits)) {
        errs.cardNumber = "Enter a valid card number.";
      }
      const expMatch = expiry.match(/^(\d{2})\/(\d{2})$/);
      if (!expMatch) {
        errs.expiry = "Use MM/YY format.";
      } else {
        const month = parseInt(expMatch[1], 10);
        const year = 2000 + parseInt(expMatch[2], 10);
        const now = new Date();
        if (month < 1 || month > 12) {
          errs.expiry = "Invalid month (01-12).";
        } else if (
          year < now.getFullYear() ||
          (year === now.getFullYear() && month < now.getMonth() + 1)
        ) {
          errs.expiry = "Card is expired.";
        }
      }
      if (!/^\d{3,4}$/.test(cvv.trim())) {
        errs.cvv = "Enter 3 or 4 digit CVV.";
      }
      if (cardHolder.trim().length < 2) {
        errs.cardHolder = "Enter cardholder name.";
      }
    }
    return errs;
  };

  const handlePay = (e) => {
    e.preventDefault();
    const errs = validatePayment();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    setStage("processing");

    setTimeout(() => {
      const generatedId = `pay_GRC${Math.random().toString(36).slice(2, 11).toUpperCase()}`;
      setTxnId(generatedId);
      setStage("success");
      setTimeout(() => {
        onSuccess({ method: tab, transactionId: generatedId });
      }, 1100);
    }, 1400);
  };

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{
        background: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(4px)",
        zIndex: 1095,
      }}
    >
      <div
        className="fm-card bg-white w-100 shadow-lg overflow-hidden"
        style={{ maxWidth: "430px", borderRadius: "20px" }}
      >
        {/* RAZORPAY-STYLE TOP HEADER */}
        <div
          className="p-4 text-white position-relative"
          style={{
            background: "linear-gradient(135deg, #064e3b 0%, #059669 100%)",
          }}
        >
          <button
            type="button"
            className="btn btn-sm text-white position-absolute top-0 end-0 m-3 p-1"
            aria-label="Close payment window"
            disabled={stage === "processing"}
            onClick={onClose}
          >
            <X size={18} />
          </button>

          <div className="d-flex align-items-center gap-3 mb-3">
            <div
              className="rounded-3 bg-white text-success d-flex align-items-center justify-content-center shadow-sm flex-shrink-0"
              style={{ width: 44, height: 44 }}
            >
              <ShoppingBag size={22} />
            </div>
            <div>
              <div className="d-flex align-items-center gap-2">
                <span className="fw-bold fs-6">Grocify Pay</span>
                <span
                  className="badge bg-white bg-opacity-25 text-white fw-semibold rounded-pill d-inline-flex align-items-center gap-1"
                  style={{ fontSize: "0.65rem" }}
                >
                  <ShieldCheck size={10} />
                  <span>SECURED</span>
                </span>
              </div>
              <div className="small opacity-75">
                {customerName || "Customer"} {customerPhone ? `• ${customerPhone}` : ""}
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-end bg-white bg-opacity-10 rounded-3 px-3 py-2">
            <span className="small opacity-90">Payable Amount</span>
            <span className="fw-bold fs-4">₹{Number(amount).toFixed(2)}</span>
          </div>
        </div>

        {/* BODY */}
        <div className="p-4">
          {stage === "processing" ? (
            <div className="text-center py-5">
              <div
                className="spinner-border text-success mb-3"
                style={{ width: "2.8rem", height: "2.8rem" }}
              ></div>
              <h6 className="fw-bold mb-1">Processing Secure Payment...</h6>
              <p className="text-muted small mb-0">
                Verifying {tab} details with your bank
              </p>
            </div>
          ) : stage === "success" ? (
            <div className="text-center py-4">
              <div
                className="rounded-circle bg-success bg-opacity-10 text-success d-inline-flex align-items-center justify-content-center mb-3"
                style={{ width: 64, height: 64 }}
              >
                <CheckCircle2 size={34} />
              </div>
              <h5 className="fw-bold text-success mb-1">Payment Successful!</h5>
              <p className="text-muted small mb-2">
                Transaction ID: <code className="fw-bold text-dark">{txnId}</code>
              </p>
              <p className="text-muted small mb-0">Confirming your Grocify order...</p>
            </div>
          ) : stage === "failed" ? (
            <div className="text-center py-4">
              <div
                className="rounded-circle bg-danger bg-opacity-10 text-danger d-inline-flex align-items-center justify-content-center mb-3"
                style={{ width: 64, height: 64 }}
              >
                <AlertCircle size={34} />
              </div>
              <h5 className="fw-bold text-danger mb-1">Simulated Payment Failed</h5>
              <p className="text-muted small mb-3">
                Test bank declined the transaction. No order was placed.
              </p>
              <button
                type="button"
                className="btn btn-fm-primary px-4"
                onClick={() => setStage("form")}
              >
                Try Again
              </button>
            </div>
          ) : (
            <form onSubmit={handlePay} noValidate>
              {/* METHOD TABS */}
              <div className="d-flex gap-2 mb-3">
                <button
                  type="button"
                  className={`btn btn-sm flex-grow-1 py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-1 rounded-3 ${
                    tab === "UPI" ? "btn-fm-primary" : "btn-light border text-dark"
                  }`}
                  onClick={() => {
                    setTab("UPI");
                    setErrors({});
                  }}
                >
                  <Smartphone size={15} />
                  <span>UPI / QR</span>
                </button>
                <button
                  type="button"
                  className={`btn btn-sm flex-grow-1 py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-1 rounded-3 ${
                    tab === "Card" ? "btn-fm-primary" : "btn-light border text-dark"
                  }`}
                  onClick={() => {
                    setTab("Card");
                    setErrors({});
                  }}
                >
                  <CreditCard size={15} />
                  <span>Debit / Credit Card</span>
                </button>
              </div>

              {tab === "UPI" ? (
                <div>
                  <label className="form-label fw-semibold small">Choose UPI App &amp; Enter UPI ID</label>
                  <div className="row g-2 mb-3">
                    {UPI_APPS.map((app) => {
                      const active = selectedUpiApp === app.id;
                      return (
                        <div key={app.id} className="col-3">
                          <button
                            type="button"
                            className={`btn btn-sm w-100 py-2 d-flex flex-column align-items-center gap-1 rounded-3 border ${
                              active
                                ? "border-success bg-success bg-opacity-10 fw-bold"
                                : "bg-light text-dark"
                            }`}
                            onClick={() => {
                              setSelectedUpiApp(app.id);
                              const base = (upiId.split("@")[0] || "vickymore").trim();
                              setUpiId(`${base}${app.suffix}`);
                              if (errors.upiId) setErrors({});
                            }}
                          >
                            <UpiAppIcon id={app.id} />
                            <span style={{ fontSize: "0.68rem" }}>{app.name}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <input
                    type="text"
                    className={`form-control ${errors.upiId ? "is-invalid" : ""}`}
                    placeholder="e.g. vickymore@okicici"
                    value={upiId}
                    onChange={(e) => {
                      setUpiId(e.target.value);
                      if (errors.upiId) setErrors({});
                    }}
                  />
                  {errors.upiId && (
                    <div className="invalid-feedback">{errors.upiId}</div>
                  )}
                </div>
              ) : (
                <div className="d-flex flex-column gap-2">
                  <div>
                    <span className="fw-semibold small d-block mb-1">Card Details</span>
                    <div className="input-group">
                      <input
                        type="text"
                        className={`form-control ${errors.cardNumber ? "is-invalid" : ""}`}
                        placeholder="0000 0000 0000 0000"
                        value={cardNumber}
                        onChange={(e) => {
                          setCardNumber(formatCardNumber(e.target.value));
                          if (errors.cardNumber) setErrors((p) => ({ ...p, cardNumber: "" }));
                        }}
                      />
                      <span className="input-group-text bg-light small fw-bold text-muted">
                        {cardBrand}
                      </span>
                    </div>
                    {errors.cardNumber && (
                      <small className="text-danger">{errors.cardNumber}</small>
                    )}
                  </div>

                  <div className="row g-2">
                    <div className="col-6">
                      <input
                        type="text"
                        className={`form-control ${errors.expiry ? "is-invalid" : ""}`}
                        placeholder="MM/YY"
                        value={expiry}
                        onChange={(e) => {
                          setExpiry(formatExpiry(e.target.value));
                          if (errors.expiry) setErrors((p) => ({ ...p, expiry: "" }));
                        }}
                      />
                      {errors.expiry && (
                        <small className="text-danger">{errors.expiry}</small>
                      )}
                    </div>
                    <div className="col-6">
                      <input
                        type="password"
                        maxLength={4}
                        className={`form-control ${errors.cvv ? "is-invalid" : ""}`}
                        placeholder="CVV"
                        value={cvv}
                        onChange={(e) => {
                          setCvv(e.target.value.replace(/\D/g, "").slice(0, 4));
                          if (errors.cvv) setErrors((p) => ({ ...p, cvv: "" }));
                        }}
                      />
                      {errors.cvv && (
                        <small className="text-danger">{errors.cvv}</small>
                      )}
                    </div>
                  </div>

                  <div>
                    <input
                      type="text"
                      className={`form-control ${errors.cardHolder ? "is-invalid" : ""}`}
                      placeholder="Vicky More"
                      value={cardHolder}
                      onChange={(e) => {
                        setCardHolder(e.target.value);
                        if (errors.cardHolder) setErrors((p) => ({ ...p, cardHolder: "" }));
                      }}
                    />
                    {errors.cardHolder && (
                      <small className="text-danger">{errors.cardHolder}</small>
                    )}
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-fm-primary w-100 py-2 mt-4 fw-bold d-flex align-items-center justify-content-center gap-2"
              >
                <Lock size={15} />
                <span>Pay ₹{Number(amount).toFixed(2)}</span>
              </button>

              <div className="d-flex justify-content-center align-items-center mt-3 pt-2 border-top small text-muted">
                <span className="d-inline-flex align-items-center gap-1" style={{ fontSize: "0.72rem" }}>
                  <ShieldCheck size={13} className="text-success" />
                  256-bit SSL Encrypted • PCI-DSS Compliant
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default RazorpayTestModal;
