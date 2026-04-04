import React, { useState, useEffect } from "react";
import { getProfile, saveProfile, getUserId, getToken } from "../api";
import { useNavigate } from "react-router-dom";

const GOALS = [
  { key: "fat_loss",    label: "Fat Loss",    icon: "🔥" },
  { key: "muscle_gain", label: "Muscle Gain", icon: "💪" },
  { key: "maintenance", label: "Maintenance", icon: "⚖️" },
  { key: "endurance",   label: "Endurance",   icon: "🏃" },
];

const CONFLICT_PAIRS = [
  {
    when: ["fat_loss", "muscle_gain"],
    msg:  "Fat loss & muscle gain have conflicting calorie needs. AI will intelligently balance this.",
  },
];

const emptyForm = {
  name: "", age: "", gender: "", height: "", weight: "", activity_level: "",
};

export default function Profile() {
  const navigate  = useNavigate();
  const userId    = getUserId();

  const [existing,   setExisting]   = useState(null);   // loaded from DB
  const [editing,    setEditing]    = useState(false);   // show form or not
  const [form,       setForm]       = useState(emptyForm);
  const [goals,      setGoals]      = useState([]);
  const [notes,      setNotes]      = useState([]);
  const [noteInput,  setNoteInput]  = useState("");
  const [warning,    setWarning]    = useState("");
  const [saving,     setSaving]     = useState(false);
  const [msg,        setMsg]        = useState("");
  const [loadError,  setLoadError]  = useState("");

  // ── load existing profile on mount ──────────
  useEffect(() => {
    if (!getToken()) { navigate("/"); return; }
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await getProfile(userId);
      if (res.status === 404) {
        // First-time user — go straight to form
        setEditing(true);
        return;
      }
      if (!res.ok) throw new Error();
      const data = await res.json();
      setExisting(data);
      // Pre-fill form with existing data
      setForm({
        name:           data.name     || "",
        age:            data.age      || "",
        gender:         data.gender   || "",
        height:         data.height   || "",
        weight:         data.weight   || "",
        activity_level: data.activity_level || "",
      });
      setGoals(data.goals  || []);
      setNotes(data.notes  || []);
    } catch {
      setLoadError("Could not load your profile. Check your connection.");
    }
  };

  // ── form handlers ────────────────────────────
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleGoal = (key) => {
    const updated = goals.includes(key)
      ? goals.filter((g) => g !== key)
      : [...goals, key];
    setGoals(updated);
    const conflict = CONFLICT_PAIRS.find((c) => c.when.every((g) => updated.includes(g)));
    setWarning(conflict ? conflict.msg : "");
  };

  const addNote = () => {
    const n = noteInput.trim();
    if (!n) return;
    setNotes([...notes, n]);
    setNoteInput("");
  };

  const removeNote = (i) => setNotes(notes.filter((_, idx) => idx !== i));

  // ── save ─────────────────────────────────────
  const handleSave = async () => {
    setMsg("");
    const { name, age, gender, height, weight, activity_level } = form;
    if (!name || !age || !gender || !height || !weight || !activity_level) {
      setMsg("error:Please fill all required fields.");
      return;
    }
    if (goals.length === 0) {
      setMsg("error:Select at least one fitness goal.");
      return;
    }

    const payload = {
      user_id: userId,
      name, gender, activity_level,
      age:    Number(age),
      height: Number(height),
      weight: Number(weight),
      goals,
      notes,
    };

    try {
      setSaving(true);
      const res = await saveProfile(payload);
      if (!res.ok) throw new Error();

      setMsg("success:Profile saved successfully!");
      setEditing(false);
      await loadProfile();  // reload fresh data
    } catch {
      setMsg("error:Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const msgType  = msg.startsWith("success") ? "alert-success" : "alert-error";
  const msgText  = msg.replace(/^(success|error):/, "");

  // ════════════════════════════════════════════
  // VIEW MODE — show existing profile
  // ════════════════════════════════════════════
  if (existing && !editing) {
    return (
      <div>
        <div className="page-header">
          <h1 className="page-title">Your <span>Profile</span></h1>
          <p className="page-subtitle">Here's the profile your AI coach uses to personalize everything.</p>
        </div>

        {/* Banner */}
        <div className="profile-banner">
          <div className="profile-banner-text">
            <h3>👋 Hey, {existing.name}</h3>
            <p>Profile loaded — looking good. Want to make any changes?</p>
          </div>
          <div className="profile-banner-actions">
            <button className="btn btn-outline btn-sm" onClick={() => setEditing(true)}>
              Update Profile
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{existing.age}</div>
            <div className="stat-label">Age</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{existing.height}cm</div>
            <div className="stat-label">Height</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{existing.weight}kg</div>
            <div className="stat-label">Weight</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ textTransform: "capitalize", fontSize: "1.1rem" }}>
              {existing.activity_level}
            </div>
            <div className="stat-label">Activity</div>
          </div>
        </div>

        <div className="card">
          <p className="card-title">Basic Info</p>
          <p className="card-sub">Your personal details</p>
          <div style={{ display: "grid", gap: "10px" }}>
            {[
              ["Gender",  existing.gender],
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", background: "rgba(255,255,255,0.03)", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.07)" }}>
                <span style={{ fontSize: "0.83rem", color: "var(--text3)" }}>{k}</span>
                <span style={{ fontSize: "0.9rem", fontWeight: 500, textTransform: "capitalize" }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <p className="card-title">Fitness Goals</p>
          <p className="card-sub">What your AI coach optimises for</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {existing.goals.map((g) => {
              const goal = GOALS.find((x) => x.key === g);
              return (
                <span key={g} className="note-chip" style={{ background: "rgba(34,197,94,0.12)", borderColor: "rgba(34,197,94,0.3)", color: "var(--green)" }}>
                  {goal ? `${goal.icon} ${goal.label}` : g}
                </span>
              );
            })}
          </div>
        </div>

        {existing.notes?.length > 0 && (
          <div className="card">
            <p className="card-title">Health Notes</p>
            <p className="card-sub">Dietary restrictions & conditions your coach respects</p>
            <div className="notes-row">
              {existing.notes.map((n, i) => (
                <span key={i} className="note-chip">{n}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ════════════════════════════════════════════
  // EDIT MODE — form
  // ════════════════════════════════════════════
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          {existing ? "Update Profile" : "Set Up Your Profile"}
        </h1>
        <p className="page-subtitle">
          {existing
            ? "Change what you need — your AI coach will adapt immediately."
            : "Tell your AI coach about yourself to get fully personalized advice."}
        </p>
      </div>

      {existing && (
        <div style={{ marginBottom: "18px" }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>
            ← Back to profile
          </button>
        </div>
      )}

      {msg && (
        <div className={`alert ${msgType}`} style={{ marginBottom: "18px" }}>
          {msgText}
        </div>
      )}

      {/* Personal Info */}
      <div className="card">
        <p className="card-title">Personal Information</p>
        <p className="card-sub">Used to calculate your daily calorie needs and macros</p>

        <label className="input-label">Full Name *</label>
        <input name="name" placeholder="e.g. Priya Sharma" value={form.name} onChange={change} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
          <div>
            <label className="input-label">Age *</label>
            <input name="age" type="number" placeholder="25" value={form.age} onChange={change} />
          </div>
          <div>
            <label className="input-label">Gender *</label>
            <select name="gender" value={form.gender} onChange={change}>
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
          <div>
            <label className="input-label">Height (cm) *</label>
            <input name="height" type="number" placeholder="165" value={form.height} onChange={change} />
          </div>
          <div>
            <label className="input-label">Weight (kg) *</label>
            <input name="weight" type="number" placeholder="65" value={form.weight} onChange={change} />
          </div>
        </div>

        <label className="input-label">Activity Level *</label>
        <select name="activity_level" value={form.activity_level} onChange={change}>
          <option value="">Select your level</option>
          <option value="sedentary">Sedentary (desk job, little exercise)</option>
          <option value="moderate">Moderate (exercise 3–4x/week)</option>
          <option value="active">Active (daily exercise or physical job)</option>
        </select>
      </div>

      {/* Goals */}
      <div className="card">
        <p className="card-title">Fitness Goals *</p>
        <p className="card-sub">Select all that apply — AI resolves conflicts automatically</p>

        <div className="goals-grid">
          {GOALS.map((g) => (
            <label
              key={g.key}
              className={`goal-chip${goals.includes(g.key) ? " selected" : ""}`}
              onClick={() => toggleGoal(g.key)}
            >
              <input
                type="checkbox"
                checked={goals.includes(g.key)}
                onChange={() => {}}
              />
              <span>{g.icon} {g.label}</span>
            </label>
          ))}
        </div>

        {warning && (
          <div className="alert alert-warn">{warning}</div>
        )}
      </div>

      {/* Health Notes */}
      <div className="card">
        <p className="card-title">Health Notes</p>
        <p className="card-sub">Dietary restrictions, allergies, medical conditions — AI strictly respects these</p>

        <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
          <input
            placeholder="e.g. vegetarian, lactose intolerance, knee injury"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") addNote(); }}
            style={{ flex: 1, marginBottom: 0 }}
          />
          <button className="btn btn-outline btn-sm" onClick={addNote} style={{ flexShrink: 0 }}>
            Add
          </button>
        </div>

        {notes.length > 0 && (
          <div className="notes-row">
            {notes.map((n, i) => (
              <span key={i} className="note-chip">
                {n}
                <button onClick={() => removeNote(i)}>✕</button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Save */}
      <div className="card">
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? <><span className="spinner" />Saving...</> : "Save Profile →"}
        </button>
      </div>
    </div>
  );
}