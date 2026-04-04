import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, register, saveSession } from "../api";

// ── Validation rules ──────────────────────────
function validatePassword(pw) {
  const errors = [];
  if (pw.length < 8)               errors.push("At least 8 characters");
  if (!/[A-Z]/.test(pw))           errors.push("One uppercase letter");
  if (!/[a-z]/.test(pw))           errors.push("One lowercase letter");
  if (!/[0-9]/.test(pw))           errors.push("One number");
  if (!/[^A-Za-z0-9]/.test(pw))   errors.push("One special character (!@#$%...)");
  return errors;
}

function validateEmail(email) {
  if (!email) return [];   // email is optional
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? []
    : ["Enter a valid email address"];
}

// ── Password strength meter ───────────────────
function strengthLabel(errors) {
  const count = errors.length;
  if (count === 0) return { label: "Strong",  color: "#22c55e", width: "100%" };
  if (count <= 2)  return { label: "Fair",    color: "#fbbf24", width: "60%"  };
  return              { label: "Weak",     color: "#f87171", width: "25%"  };
}

export default function Login() {
  const navigate = useNavigate();
  const [tab,     setTab]     = useState("login");
  const [form,    setForm]    = useState({ username: "", password: "", email: "" });
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setTouched({ ...touched, [e.target.name]: true });
  };

  const pwErrors    = validatePassword(form.password);
  const emailErrors = validateEmail(form.email);
  const strength    = strengthLabel(pwErrors);

  const canSubmit = tab === "login"
    ? form.username.trim() && form.password.trim()
    : form.username.trim() && pwErrors.length === 0 && emailErrors.length === 0;

  const submit = async () => {
    setError("");
    if (!form.username.trim()) { setError("Username is required."); return; }
    if (!form.password.trim()) { setError("Password is required."); return; }

    if (tab === "register") {
      if (pwErrors.length > 0) {
        setError("Password does not meet the requirements below.");
        setTouched({ ...touched, password: true });
        return;
      }
      if (emailErrors.length > 0) {
        setError("Please enter a valid email address.");
        return;
      }
    }

    try {
      setLoading(true);
      const fn   = tab === "login" ? login : register;
      const res  = await fn(form);
      const data = await res.json();

      if (!res.ok) { setError(data.detail || "Something went wrong."); return; }
      saveSession(data);
      navigate("/dashboard");
    } catch {
      setError("Could not reach the server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => { if (e.key === "Enter") submit(); };

  const switchTab = (t) => {
    setTab(t); setError("");
    setForm({ username: "", password: "", email: "" });
    setTouched({});
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon">🌿</div>
          <div className="auth-logo-text">NutriCoach AI</div>
        </div>

        <h1 className="auth-title">
          {tab === "login" ? "Welcome back" : "Create account"}
        </h1>
        <p className="auth-subtitle">
          {tab === "login"
            ? "Sign in to continue to your nutrition dashboard."
            : "Join to get your personalized AI nutrition coach."}
        </p>

        {/* Tabs */}
        <div className="auth-tabs">
          <button className={`auth-tab${tab === "login"    ? " active" : ""}`} onClick={() => switchTab("login")}>
            Sign in
          </button>
          <button className={`auth-tab${tab === "register" ? " active" : ""}`} onClick={() => switchTab("register")}>
            Register
          </button>
        </div>

        {/* Username */}
        <label className="input-label">Username</label>
        <input
          name="username"
          placeholder="your_username"
          value={form.username}
          onChange={change}
          onKeyDown={handleKey}
          autoComplete="username"
        />

        {/* Email (register only) */}
        {tab === "register" && (
          <>
            <label className="input-label">Email <span style={{ color: "var(--text3)", fontWeight: 400 }}>(optional)</span></label>
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={change}
              autoComplete="email"
            />
            {touched.email && emailErrors.length > 0 && (
              <div style={{ marginTop: "-10px", marginBottom: "12px", fontSize: "0.83rem", color: "var(--red)" }}>
                {emailErrors[0]}
              </div>
            )}
          </>
        )}

        {/* Password */}
        <label className="input-label">Password</label>
        <input
          name="password"
          type="password"
          placeholder="••••••••"
          value={form.password}
          onChange={change}
          onKeyDown={handleKey}
          autoComplete={tab === "login" ? "current-password" : "new-password"}
        />

        {/* Password strength + requirements (register only) */}
        {tab === "register" && form.password.length > 0 && (
          <div style={{ marginTop: "-8px", marginBottom: "14px" }}>
            {/* Strength bar */}
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
              <div style={{ flex: 1, height: "4px", borderRadius: "4px", background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                <div style={{
                  height: "100%",
                  width: strength.width,
                  background: strength.color,
                  borderRadius: "4px",
                  transition: "width 0.3s, background 0.3s",
                }} />
              </div>
              <span style={{ fontSize: "0.78rem", fontWeight: 600, color: strength.color, minWidth: "48px" }}>
                {strength.label}
              </span>
            </div>

            {/* Requirement checklist */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 12px" }}>
              {[
                { label: "8+ characters",         ok: form.password.length >= 8 },
                { label: "Uppercase letter",       ok: /[A-Z]/.test(form.password) },
                { label: "Lowercase letter",       ok: /[a-z]/.test(form.password) },
                { label: "Number",                 ok: /[0-9]/.test(form.password) },
                { label: "Special character",      ok: /[^A-Za-z0-9]/.test(form.password) },
              ].map(({ label, ok }) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.78rem" }}>
                  <span style={{ color: ok ? "var(--green)" : "var(--text3)", fontSize: "12px" }}>
                    {ok ? "✓" : "○"}
                  </span>
                  <span style={{ color: ok ? "var(--text2)" : "var(--text3)" }}>{label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="alert alert-error" style={{ marginBottom: "14px" }}>{error}</div>
        )}

        {/* Submit */}
        <button
          className="btn btn-primary"
          style={{ marginTop: "4px" }}
          onClick={submit}
          disabled={loading || !canSubmit}
        >
          {loading
            ? <><span className="spinner" />Processing...</>
            : tab === "login" ? "Sign in →" : "Create account →"}
        </button>
      </div>
    </div>
  );
}