import React, { useState } from "react";
import { saveNutritionLog, getNutritionLogs } from "../api";
import "../styles/Profile.css";

function NutritionLog() {
  const [food, setFood] = useState("");
  const [calories, setCalories] = useState("");
  const [logs, setLogs] = useState([]);
  const [msg, setMsg] = useState("");

  const saveLog = async () => {
    setMsg("");

    const userId = localStorage.getItem("user_id");
    if (!food || !calories) {
      setMsg("Please enter food and calories");
      return;
    }

    await saveNutritionLog({
      user_id: userId,
      date: new Date().toISOString().slice(0, 10),
      foods: [{ name: food, calories: Number(calories) }],
    });

    setFood("");
    setCalories("");
    setMsg("Nutrition log saved successfully ✅");
  };

  const fetchLogs = async () => {
    const userId = localStorage.getItem("user_id");
    const data = await (await getNutritionLogs(userId)).json();
    setLogs(data);
  };

  return (
    <div className="page-container">
      {/* INPUT CARD */}
      <div className="card">
        <h2>Nutrition Log</h2>
        <p>Track what you eat to improve recommendations</p>

        <div className="log-input-grid">
          <input
            placeholder="Food name"
            value={food}
            onChange={(e) => setFood(e.target.value)}
          />
          <input
            placeholder="Calories"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
          />
        </div>

        <button onClick={saveLog}>Save Entry</button>

        {msg && (
          <p style={{ marginTop: "12px", color: "#16a34a", fontWeight: 500 }}>
            {msg}
          </p>
        )}
      </div>

      {/* HISTORY CARD */}
      <div className="card">
        <h2>Nutrition History</h2>
        <p>Your recent food entries</p>

        <button onClick={fetchLogs}>View Logs</button>

        <div className="logs-list" style={{ marginTop: "20px" }}>
          {logs.map((log, i) => (
            <div key={i} className="log-card">
              <strong>{log.date}</strong>

              {log.foods.map((f, j) => (
                <div key={j} className="log-row">
                  <span>{f.name}</span>
                  <span>{f.calories} kcal</span>
                </div>
              ))}
            </div>
          ))}

          {logs.length === 0 && (
            <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
              No logs yet
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default NutritionLog;
