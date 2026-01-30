import React, { useState } from "react";
import { saveProfile } from "../api";
import "../styles/Profile.css";

const GOALS = [
  { key: "fat_loss", label: "Fat Loss" },
  { key: "muscle_gain", label: "Muscle Gain" },
  { key: "maintenance", label: "Maintenance" },
  { key: "endurance", label: "Endurance" },
];

const CONFLICTS = [
  {
    when: ["fat_loss", "muscle_gain"],
    message:
      "Fat loss and muscle gain use opposite calorie strategies. AI will balance this.",
  },
];

function Profile() {
  const [form, setForm] = useState({
    user_id: "user_001",
    name: "",
    age: "",
    gender: "",
    height: "",
    weight: "",
    activity_level: "",
  });

  const [goals, setGoals] = useState([]);
  const [notes, setNotes] = useState([]);
  const [noteInput, setNoteInput] = useState("");
  const [warning, setWarning] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const toggleGoal = (goal) => {
    const updated = goals.includes(goal)
      ? goals.filter((g) => g !== goal)
      : [...goals, goal];

    setGoals(updated);

    const conflict = CONFLICTS.find((c) =>
      c.when.every((g) => updated.includes(g))
    );
    setWarning(conflict ? conflict.message : "");
  };

  const addNote = () => {
    if (!noteInput.trim()) return;
    setNotes([...notes, noteInput.trim()]);
    setNoteInput("");
  };

  const handleSave = async () => {
    if (
      !form.name ||
      !form.age ||
      !form.gender ||
      !form.height ||
      !form.weight ||
      !form.activity_level
    ) {
      alert("Please fill all required fields");
      return;
    }

    if (goals.length === 0) {
      alert("Select at least one goal");
      return;
    }

    const payload = {
      ...form,
      age: Number(form.age),
      height: Number(form.height),
      weight: Number(form.weight),
      goals,
      notes,
    };

    try {
      setSaving(true);
      const res = await saveProfile(payload);
      if (!res.ok) throw new Error();

      // ✅ CRITICAL FIX
      localStorage.setItem("user_id", form.user_id);

      alert("Profile saved successfully");
    } catch {
      alert("Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">Personal Health Profile</h1>
      <p className="page-subtitle">
        Used to personalize nutrition insights and recommendations
      </p>

      <div className="card">
        <h2>Personal Information</h2>

        <input name="name" placeholder="Full Name" onChange={handleChange} />
        <input name="age" type="number" placeholder="Age" onChange={handleChange} />

        <select name="gender" onChange={handleChange}>
          <option value="">Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>

        <input name="height" type="number" placeholder="Height (cm)" onChange={handleChange} />
        <input name="weight" type="number" placeholder="Weight (kg)" onChange={handleChange} />

        <select name="activity_level" onChange={handleChange}>
          <option value="">Activity Level</option>
          <option value="sedentary">Sedentary</option>
          <option value="moderate">Moderate</option>
          <option value="active">Active</option>
        </select>
      </div>

      <div className="card">
        <h2>Fitness Goals</h2>
        <div className="goals-list">
          {GOALS.map((g) => (
            <label key={g.key} className="goal-item">
              <input
                type="checkbox"
                checked={goals.includes(g.key)}
                onChange={() => toggleGoal(g.key)}
              />
              <span>{g.label}</span>
            </label>
          ))}
        </div>

        {warning && <div className="soft-warning">⚠️ {warning}</div>}
      </div>

      <div className="card">
        <h2>Health Notes (Optional)</h2>

        <input
          placeholder="e.g. vegetarian, lactose intolerance"
          value={noteInput}
          onChange={(e) => setNoteInput(e.target.value)}
        />
        <button onClick={addNote}>Add</button>

        <div className="notes-list">
          {notes.map((n, i) => (
            <div key={i} className="note-chip">
              {n}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <button onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </div>
    </div>
  );
}

export default Profile;
