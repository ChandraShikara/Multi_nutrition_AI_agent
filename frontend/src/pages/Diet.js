import React, { useState } from "react";
import { getProfile, getDietRecommendation } from "../api";
import "../styles/Profile.css";

function Diet() {
  const [diet, setDiet] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchDiet = async () => {
    setError("");
    setDiet(null);
    setLoading(true);

    try {
      const userId = localStorage.getItem("user_id");
      if (!userId) throw new Error("Save profile first");

      const profileRes = await getProfile(userId);
      if (!profileRes.ok) throw new Error("Profile not found");

      const profile = await profileRes.json();

      const dietRes = await getDietRecommendation(profile);
      const data = await dietRes.json();

      setDiet(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card">
        <h2>Diet Recommendation</h2>

        <button onClick={fetchDiet} disabled={loading}>
          {loading ? "Generating..." : "Generate Diet"}
        </button>

        {error && <div className="soft-warning">⚠️ {error}</div>}

        {diet && (
          <>
            <p><b>Calories:</b> {diet.estimated_calories}</p>
            <p><b>Breakfast:</b> {diet.diet_plan.breakfast}</p>
            <p><b>Lunch:</b> {diet.diet_plan.lunch}</p>
            <p><b>Dinner:</b> {diet.diet_plan.dinner}</p>
          </>
        )}
      </div>
    </div>
  );
}

export default Diet;
