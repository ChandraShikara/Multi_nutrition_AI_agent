import React, { useState, useEffect } from "react";
import { getProfile, getNutritionLogs, getUserId, getUsername, getToken } from "../api";
import { useNavigate } from "react-router-dom";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const navigate  = useNavigate();
  const userId    = getUserId();
  const username  = getUsername();

  const [profile, setProfile] = useState(null);
  const [logs,    setLogs]    = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) { navigate("/"); return; }
    load();
  }, []);

  const load = async () => {
    try {
      const [pRes, lRes] = await Promise.all([
        getProfile(userId),
        getNutritionLogs(userId),
      ]);
      if (pRes.ok) setProfile(await pRes.json());
      if (lRes.ok) setLogs(await lRes.json());
    } catch { /* silent */ } finally {
      setLoading(false);
    }
  };

  const today    = new Date().toISOString().slice(0, 10);
  const todayLog = logs.filter((l) => l.date === today);
  const todayCal = todayLog.reduce((s, l) => s + (l.calories || 0), 0);
  const streak   = calcStreak(logs);

  if (loading) {
    return (
      <div style={{ padding: "60px 0", textAlign: "center", color: "var(--text3)" }}>
        <span className="spinner" />Loading your dashboard...
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">
          {greeting()}, <span>{profile?.name || username} 👋</span>
        </h1>
        <p className="page-subtitle">
          {profile
            ? `Here's your nutrition overview for today, ${today}.`
            : "Complete your profile to unlock personalized AI recommendations."}
        </p>
      </div>

      {/* No profile nudge */}
      {!profile && (
        <div className="alert alert-warn" style={{ marginBottom: "22px" }}>
          You haven't set up your profile yet.{" "}
          <button
            className="btn btn-outline btn-sm"
            style={{ display: "inline-block", width: "auto", marginLeft: "10px" }}
            onClick={() => navigate("/profile")}
          >
            Set up profile →
          </button>
        </div>
      )}

      {/* Quick stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{todayCal}</div>
          <div className="stat-label">Cal today</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{todayLog.length}</div>
          <div className="stat-label">Meals logged</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{streak}</div>
          <div className="stat-label">Day streak</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{logs.length}</div>
          <div className="stat-label">Total entries</div>
        </div>
      </div>

      {/* Profile summary */}
      {profile && (
        <div className="card">
          <p className="card-title">Your Coach Profile</p>
          <p className="card-sub">AI uses these to tailor every recommendation</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            {[
              ["Age",      `${profile.age} yrs`],
              ["Height",   `${profile.height} cm`],
              ["Weight",   `${profile.weight} kg`],
              ["Activity", profile.activity_level],
            ].map(([k, v]) => (
              <div key={k} style={{ padding: "8px 14px", background: "rgba(255,255,255,0.04)", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.07)", fontSize: "0.85rem" }}>
                <span style={{ color: "var(--text3)", marginRight: "6px" }}>{k}:</span>
                <span style={{ fontWeight: 600, textTransform: "capitalize" }}>{v}</span>
              </div>
            ))}
          </div>
          {profile.goals?.length > 0 && (
            <div style={{ marginTop: "14px", display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {profile.goals.map((g) => (
                <span key={g} className="note-chip" style={{ background: "rgba(34,197,94,0.12)", borderColor: "rgba(34,197,94,0.3)", color: "var(--green)" }}>
                  {g.replace("_", " ")}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Recent meals */}
      {todayLog.length > 0 && (
        <div className="card">
          <p className="card-title">Today's Meals</p>
          <p className="card-sub">What your AI coach sees about today</p>
          <div className="log-list">
            {todayLog.map((l, i) => (
              <div className="log-entry" key={i}>
                <div>
                  <div className="log-food">{l.food_name}</div>
                  <div className="log-date">{l.serving_size}</div>
                </div>
                <div className="log-macros">
                  <span className="macro-pill macro-cal">{l.calories} cal</span>
                  <span className="macro-pill macro-pro">{l.protein_g}g P</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
        <button className="btn btn-outline" onClick={() => navigate("/log")}>
          🍽️  Log a meal
        </button>
        <button className="btn btn-outline" onClick={() => navigate("/diet")}>
          📋  Get diet plan
        </button>
        <button className="btn btn-outline" onClick={() => navigate("/ask-ai")}>
          🤖  Ask AI coach
        </button>
        <button className="btn btn-outline" onClick={() => navigate("/profile")}>
          👤  Update profile
        </button>
      </div>
    </div>
  );
}

// Count consecutive days with at least 1 log
function calcStreak(logs) {
  if (!logs.length) return 0;
  const dates = [...new Set(logs.map((l) => l.date))].sort().reverse();
  const today = new Date().toISOString().slice(0, 10);
  let streak = 0;
  let check  = today;
  for (const d of dates) {
    if (d === check) {
      streak++;
      const prev = new Date(check);
      prev.setDate(prev.getDate() - 1);
      check = prev.toISOString().slice(0, 10);
    } else {
      break;
    }
  }
  return streak;
}