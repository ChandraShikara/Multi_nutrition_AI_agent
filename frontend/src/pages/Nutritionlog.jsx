import React, { useState, useEffect } from "react";
import { logFood, getNutritionLogs, deleteNutritionLog, getUserId, getToken } from "../api";
import { useNavigate } from "react-router-dom";

export default function NutritionLog() {
  const navigate = useNavigate();
  const userId   = getUserId();

  const [foodInput,    setFoodInput]    = useState("");
  const [logs,         setLogs]         = useState([]);
  const [saving,       setSaving]       = useState(false);
  const [loading,      setLoading]      = useState(false);
  const [lastAdded,    setLastAdded]    = useState(null);
  const [error,        setError]        = useState("");
  const [msg,          setMsg]          = useState("");
  const [deletingId,   setDeletingId]   = useState(null);
  const [confirmId,    setConfirmId]    = useState(null);

  // ── Clarification state ──────────────────────────
  const [needsClarify,   setNeedsClarify]   = useState(false);
  const [clarifyMsg,     setClarifyMsg]     = useState("");
  const [clarifyInput,   setClarifyInput]   = useState("");

  useEffect(() => {
    if (!getToken()) { navigate("/"); return; }
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res  = await getNutritionLogs(userId);
      const data = await res.json();
      setLogs(Array.isArray(data) ? data : []);
    } catch {
      setError("Could not load nutrition history.");
    } finally {
      setLoading(false);
    }
  };

  // ── Submit food log (first attempt OR after clarification) ──
  const handleLog = async (overrideInput) => {
    const input = overrideInput || foodInput;
    setError(""); setMsg(""); setLastAdded(null);
    setNeedsClarify(false); setClarifyMsg("");

    if (!input.trim()) {
      setError("Please enter what you ate.");
      return;
    }

    try {
      setSaving(true);
      const res  = await logFood({ user_id: userId, food_name: input.trim() });
      const data = await res.json();

      if (!res.ok) {
        setError(data.detail || "Failed to log food.");
        return;
      }

      // ── AI needs quantity clarification ──
      if (data.status === "clarify") {
        setNeedsClarify(true);
        setClarifyMsg(data.message);
        setClarifyInput("");
        return;
      }

      // ── Successfully saved ──
      setLastAdded(data.nutrition);
      setMsg("Food logged successfully!");
      setFoodInput("");
      setClarifyInput("");
      await fetchLogs();

    } catch {
      setError("Could not save. Check your connection.");
    } finally {
      setSaving(false);
    }
  };

  // ── Submit after user provides clarification ──
  const handleClarifySubmit = () => {
    if (!clarifyInput.trim()) {
      setError("Please enter the quantity.");
      return;
    }
    // Combine original food with clarification
    const combined = `${foodInput} — ${clarifyInput}`;
    handleLog(combined);
  };

  const handleDelete = async (logId) => {
    setDeletingId(logId);
    try {
      await deleteNutritionLog(logId);
      setLogs(prev => prev.filter(l => l.log_id !== logId));
      setConfirmId(null);
    } catch {
      setError("Delete failed. Try again.");
    } finally {
      setDeletingId(null);
    }
  };

  // Today totals
  const today     = new Date().toISOString().slice(0, 10);
  const todayLog  = logs.filter(l => l.date === today);
  const todayCal  = todayLog.reduce((s, l) => s + (l.calories  || 0), 0);
  const todayPro  = todayLog.reduce((s, l) => s + (l.protein_g || 0), 0);
  const todayCarb = todayLog.reduce((s, l) => s + (l.carbs_g   || 0), 0);
  const todayFat  = todayLog.reduce((s, l) => s + (l.fat_g     || 0), 0);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Nutrition <span>Log</span></h1>
        <p className="page-subtitle">
          Describe what you ate with quantity — AI estimates all macros automatically.
        </p>
      </div>

      {/* Today totals */}
      {todayLog.length > 0 && (
        <div className="stats-grid" style={{ marginBottom: "22px" }}>
          <div className="stat-card"><div className="stat-value">{todayCal}</div><div className="stat-label">Cal today</div></div>
          <div className="stat-card"><div className="stat-value" style={{ color: "var(--teal)" }}>{Math.round(todayPro)}g</div><div className="stat-label">Protein</div></div>
          <div className="stat-card"><div className="stat-value" style={{ color: "var(--amber)" }}>{Math.round(todayCarb)}g</div><div className="stat-label">Carbs</div></div>
          <div className="stat-card"><div className="stat-value" style={{ color: "var(--red)" }}>{Math.round(todayFat)}g</div><div className="stat-label">Fat</div></div>
        </div>
      )}

      {/* Log input card */}
      <div className="card">
        <p className="card-title">Log a Meal</p>
        <p className="card-sub">
          Include quantity for accuracy — e.g. "4 eggs", "2 chapatis with 1 bowl dal", "1 cup rice"
        </p>

        {/* ── Main input ── */}
        {!needsClarify && (
          <div style={{ display: "flex", gap: "10px" }}>
            <input
              placeholder='e.g. "4 scrambled eggs" or "2 rotis with 1 bowl dal"'
              value={foodInput}
              onChange={(e) => setFoodInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleLog(); }}
              style={{ flex: 1, marginBottom: 0 }}
            />
            <button
              className="btn btn-primary"
              style={{ width: "auto", minWidth: "100px", flexShrink: 0 }}
              onClick={() => handleLog()}
              disabled={saving}
            >
              {saving ? <><span className="spinner" />Estimating...</> : "Log it →"}
            </button>
          </div>
        )}

        {/* ── Clarification prompt ── */}
        {needsClarify && (
          <div style={{
            padding: "18px",
            background: "rgba(251,191,36,0.07)",
            border: "1px solid rgba(251,191,36,0.3)",
            borderRadius: "12px",
            marginBottom: "4px",
          }}>
            <p style={{ fontSize: "0.93rem", color: "var(--amber)", fontWeight: 600, marginBottom: "10px" }}>
              Quantity needed
            </p>
            <p style={{ fontSize: "0.9rem", color: "var(--text)", marginBottom: "14px", lineHeight: 1.6 }}>
              {clarifyMsg}
            </p>
            <div style={{ display: "flex", gap: "10px" }}>
              <input
                placeholder='e.g. "1 cup", "2 pieces", "150g"'
                value={clarifyInput}
                onChange={(e) => setClarifyInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleClarifySubmit(); }}
                style={{ flex: 1, marginBottom: 0 }}
              />
              <button
                className="btn btn-primary"
                style={{ width: "auto", minWidth: "100px", flexShrink: 0 }}
                onClick={handleClarifySubmit}
                disabled={saving}
              >
                {saving ? <><span className="spinner" />...</> : "Submit →"}
              </button>
              <button
                className="btn btn-ghost"
                style={{ width: "auto", flexShrink: 0 }}
                onClick={() => { setNeedsClarify(false); setFoodInput(""); }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {error && <div className="alert alert-error"  style={{ marginTop: "12px" }}>{error}</div>}
        {msg   && <div className="alert alert-success" style={{ marginTop: "12px" }}>✓ {msg}</div>}

        {/* AI result */}
        {lastAdded && (
          <div style={{
            marginTop: "18px", padding: "18px",
            background: "rgba(34,197,94,0.06)",
            border: "1px solid rgba(34,197,94,0.18)",
            borderRadius: "12px",
          }}>
            <p style={{ fontSize: "0.8rem", color: "var(--text3)", marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              AI estimated for: {lastAdded.food_name}
            </p>
            <p style={{ fontSize: "0.82rem", color: "var(--text3)", marginBottom: "10px" }}>
              Quantity: {lastAdded.quantity_description || lastAdded.serving_size}
            </p>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <span className="macro-pill macro-cal">🔥 {lastAdded.calories} kcal</span>
              <span className="macro-pill macro-pro">Protein {lastAdded.protein_g}g</span>
              <span className="macro-pill macro-carb">Carbs {lastAdded.carbs_g}g</span>
              <span className="macro-pill macro-fat">Fat {lastAdded.fat_g}g</span>
              {lastAdded.fiber_g > 0 && (
                <span className="macro-pill" style={{ background: "rgba(34,197,94,0.1)", color: "var(--green)" }}>
                  Fiber {lastAdded.fiber_g}g
                </span>
              )}
            </div>
          </div>
        )}

        {/* Tip */}
        <div style={{ marginTop: "14px", padding: "10px 14px", background: "rgba(255,255,255,0.03)", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.06)" }}>
          <p style={{ fontSize: "0.8rem", color: "var(--text3)", margin: 0, lineHeight: 1.6 }}>
            Tip: Include quantity for accurate results. "4 eggs" → AI multiplies for 4. "rice" alone → AI will ask how much.
          </p>
        </div>
      </div>

      {/* History */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
          <div>
            <p className="card-title">History</p>
            <p className="card-sub" style={{ marginBottom: 0 }}>All your logged meals — tap 🗑 to remove a wrong entry</p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={fetchLogs}>Refresh</button>
        </div>

        {loading && <p style={{ color: "var(--text3)", fontSize: "0.88rem" }}><span className="spinner" />Loading...</p>}

        {!loading && logs.length === 0 && (
          <p style={{ color: "var(--text3)", fontSize: "0.88rem", textAlign: "center", padding: "20px 0" }}>
            No logs yet — start by logging your first meal above.
          </p>
        )}

        <div className="log-list">
          {logs.map((log, i) => {
            const id        = log.log_id || i;
            const isConfirm = confirmId  === id;
            const isDeleting= deletingId === id;

            return (
              <div key={id} style={{
                display: "flex", alignItems: "center",
                justifyContent: "space-between",
                padding: "13px 16px",
                background: isConfirm ? "rgba(248,113,113,0.07)" : "rgba(255,255,255,0.03)",
                border: `1px solid ${isConfirm ? "rgba(248,113,113,0.3)" : "rgba(255,255,255,0.09)"}`,
                borderRadius: "10px",
                transition: "all 0.15s",
                gap: "12px",
              }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="log-food" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {log.food_name}
                  </div>
                  <div className="log-date">
                    {log.date} · {log.quantity_description || log.serving_size}
                  </div>
                </div>

                <div className="log-macros" style={{ flexShrink: 0 }}>
                  <span className="macro-pill macro-cal">{log.calories} cal</span>
                  <span className="macro-pill macro-pro">{log.protein_g}g P</span>
                  <span className="macro-pill macro-carb">{log.carbs_g}g C</span>
                </div>

                <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: "6px" }}>
                  {!isConfirm ? (
                    <button onClick={() => setConfirmId(id)} style={{ background: "none", border: "1px solid rgba(248,113,113,0.3)", borderRadius: "8px", color: "var(--red)", cursor: "pointer", padding: "5px 9px", fontSize: "14px", lineHeight: 1, width: "auto" }}>
                      🗑
                    </button>
                  ) : (
                    <>
                      <span style={{ fontSize: "0.78rem", color: "var(--red)", whiteSpace: "nowrap" }}>Delete?</span>
                      <button onClick={() => handleDelete(id)} disabled={isDeleting} style={{ background: "rgba(248,113,113,0.2)", border: "1px solid rgba(248,113,113,0.4)", borderRadius: "7px", color: "var(--red)", cursor: isDeleting ? "not-allowed" : "pointer", padding: "4px 10px", fontSize: "0.78rem", fontWeight: 700, width: "auto" }}>
                        {isDeleting ? "..." : "Yes"}
                      </button>
                      <button onClick={() => setConfirmId(null)} style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "7px", color: "var(--text2)", cursor: "pointer", padding: "4px 10px", fontSize: "0.78rem", fontWeight: 700, width: "auto" }}>
                        No
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}