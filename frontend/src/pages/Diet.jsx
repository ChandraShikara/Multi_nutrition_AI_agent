import React, { useState, useEffect } from "react";
import { getProfile, getDietRecommendation, getUserId, getToken } from "../api";
import { useNavigate } from "react-router-dom";

export default function Diet() {
  const navigate = useNavigate();
  const userId   = getUserId();

  const [diet,    setDiet]    = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  useEffect(() => {
    if (!getToken()) navigate("/");
  }, []);

  const fetchDiet = async () => {
    setError(""); setDiet(null); setLoading(true);
    try {
      const pRes = await getProfile(userId);
      if (!pRes.ok) {
        setError("Please complete your profile first.");
        return;
      }
      const profile = await pRes.json();
      const dRes    = await getDietRecommendation(profile);
      const data    = await dRes.json();
      if (!dRes.ok) { setError(data.detail || "AI could not generate a plan."); return; }
      setDiet(data);
    } catch {
      setError("Could not reach the backend.");
    } finally {
      setLoading(false);
    }
  };

  const MEALS = [
    ["breakfast", "🌅 Breakfast"],
    ["lunch",     "☀️  Lunch"],
    ["dinner",    "🌙 Dinner"],
    ["snacks",    "🥜 Snacks"],
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Diet <span>Recommendation</span></h1>
        <p className="page-subtitle">
          AI generates a full-day meal plan tailored to your goals, body stats, and health notes.
        </p>
      </div>

      <div className="card">
        <p className="card-title">Generate Today's Plan</p>
        <p className="card-sub">Based on your profile, goals, and dietary restrictions</p>
        <button className="btn btn-primary" onClick={fetchDiet} disabled={loading}>
          {loading ? <><span className="spinner" />Generating your plan...</> : "Generate Diet Plan →"}
        </button>
        {error && <div className="alert alert-error" style={{ marginTop: "14px" }}>{error}</div>}
      </div>

      {diet && (
        <>
          {/* Calorie target */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{diet.estimated_calories}</div>
              <div className="stat-label">Target calories</div>
            </div>
            {diet.goals_considered?.map((g) => (
              <div className="stat-card" key={g}>
                <div className="stat-value" style={{ fontSize: "1.1rem", textTransform: "capitalize" }}>
                  {g.replace("_", " ")}
                </div>
                <div className="stat-label">Goal</div>
              </div>
            ))}
          </div>

          {/* Meals */}
          <div className="card">
            <p className="card-title">Your Meal Plan</p>
            <p className="card-sub">
              {diet.notes_considered?.length > 0
                ? `Restrictions respected: ${diet.notes_considered.join(", ")}`
                : "No dietary restrictions applied"}
            </p>
            <div className="diet-grid">
              {MEALS.map(([key, label]) =>
                diet.diet_plan?.[key] ? (
                  <div className="diet-meal" key={key}>
                    <div className="diet-meal-title">{label}</div>
                    <div className="diet-meal-content">{diet.diet_plan[key]}</div>
                  </div>
                ) : null
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}