import React, { useState, useEffect } from "react";
import { askAI, getUserId, getToken } from "../api";
import { useNavigate } from "react-router-dom";

const QUICK_QUESTIONS = [
  "What should I eat for breakfast to support my goals?",
  "Am I hitting enough protein based on my recent meals?",
  "Is rice good or bad for fat loss?",
  "What should I avoid with lactose intolerance?",
];

export default function AskAI() {
  const navigate = useNavigate();
  const userId   = getUserId();

  const [question, setQuestion] = useState("");
  const [answer,   setAnswer]   = useState("");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  useEffect(() => {
    if (!getToken()) navigate("/");
  }, []);

  const submit = async (q) => {
    const text = q || question;
    setAnswer(""); setError("");
    if (!text.trim()) { setError("Please enter a question."); return; }

    try {
      setLoading(true);
      const res  = await askAI({ user_id: userId, question: text.trim() });
      const data = await res.json();
      if (!res.ok) { setError(data.detail || "AI could not answer."); return; }
      setAnswer(data.answer);
      if (!q) setQuestion(text);  // keep typed question visible
    } catch {
      setError("Could not reach the backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Ask Your <span>AI Coach</span></h1>
        <p className="page-subtitle">
          Personalized answers using your profile, goals, health notes, and nutrition history.
        </p>
      </div>

      {/* Quick questions */}
      <div className="card">
        <p className="card-title">Quick Questions</p>
        <p className="card-sub">Tap any to ask instantly</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              className="btn btn-ghost btn-sm"
              style={{ width: "auto", fontSize: "0.8rem", textAlign: "left" }}
              onClick={() => { setQuestion(q); submit(q); }}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Ask */}
      <div className="card">
        <p className="card-title">Ask Anything</p>
        <p className="card-sub">About nutrition, your diet, food choices, supplements — anything</p>

        <textarea
          placeholder="e.g. Is paneer okay for fat loss if I'm lactose intolerant? What about whey protein?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          style={{ marginBottom: "12px" }}
        />

        <button className="btn btn-primary" onClick={() => submit()} disabled={loading}>
          {loading ? <><span className="spinner" />Your coach is thinking...</> : "Ask my AI coach →"}
        </button>

        {error && <div className="alert alert-error" style={{ marginTop: "14px" }}>{error}</div>}
      </div>

      {/* Answer */}
      {answer && (
        <div className="card">
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
            <div style={{ width: "32px", height: "32px", background: "linear-gradient(135deg,var(--green),var(--teal))", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>
              🌿
            </div>
            <div>
              <p style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--text)" }}>NutriCoach AI</p>
              <p style={{ fontSize: "0.75rem", color: "var(--text3)" }}>Personalized to your profile & food history</p>
            </div>
          </div>
          <div className="ai-answer">{answer}</div>
        </div>
      )}
    </div>
  );
}