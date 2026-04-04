import React from "react";
import { BrowserRouter, Routes, Route, NavLink, Navigate, useNavigate } from "react-router-dom";
import "./App.css";

import Login        from "./pages/Login";
import Dashboard    from "./pages/Dashboard";
import Profile      from "./pages/Profile";
import NutritionLog from "./pages/Nutritionlog";
import Diet         from "./pages/Diet";
import AskAI        from "./pages/AskAI";
import { isLoggedIn, clearSession } from "./api";

// ─── Route guard ─────────────────────────────
function PrivateRoute({ children }) {
  return isLoggedIn() ? children : <Navigate to="/" replace />;
}

// ─── Sidebar ─────────────────────────────────
const NAV = [
  { to: "/dashboard", label: "Dashboard",     icon: "⊞" },
  { to: "/profile",   label: "Profile",       icon: "👤" },
  { to: "/log",       label: "Nutrition Log", icon: "🍽️" },
  { to: "/diet",      label: "Diet Plan",     icon: "📋" },
  { to: "/ask-ai",    label: "Ask AI Coach",  icon: "🤖" },
];

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearSession();
    navigate("/");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">🌿</div>
        <div className="sidebar-brand-text">
          NutriCoach
          <span>AI Nutrition Coach</span>
        </div>
      </div>

      <nav className="nav-links">
        {NAV.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            <span className="nav-icon">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="nav-bottom">
        <button className="nav-link btn-danger" onClick={handleLogout} style={{ color: "var(--red)", background: "none", border: "none", width: "100%" }}>
          <span className="nav-icon">↩</span>
          Sign out
        </button>
      </div>
    </aside>
  );
}

// ─── Layout wrapper (sidebar + content) ──────
function AppLayout({ children }) {
  return (
    <div className="app-root">
      <Sidebar />
      <main className="main-content">{children}</main>
    </div>
  );
}

// ─── App ─────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/"  element={
          isLoggedIn() ? <Navigate to="/dashboard" replace /> : <Login />
        } />

        {/* Protected */}
        <Route path="/dashboard" element={
          <PrivateRoute><AppLayout><Dashboard /></AppLayout></PrivateRoute>
        } />
        <Route path="/profile" element={
          <PrivateRoute><AppLayout><Profile /></AppLayout></PrivateRoute>
        } />
        <Route path="/log" element={
          <PrivateRoute><AppLayout><NutritionLog /></AppLayout></PrivateRoute>
        } />
        <Route path="/diet" element={
          <PrivateRoute><AppLayout><Diet /></AppLayout></PrivateRoute>
        } />
        <Route path="/ask-ai" element={
          <PrivateRoute><AppLayout><AskAI /></AppLayout></PrivateRoute>
        } />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}