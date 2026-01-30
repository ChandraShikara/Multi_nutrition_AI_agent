import React, { useState } from "react";
import { askAI } from "../api";
import "../styles/Profile.css";

function AskAI() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setAnswer("");
    setError("");

    const userId = localStorage.getItem("user_id");
    if (!userId) {
      setError("Please save your profile first.");
      return;
    }

    if (!question.trim()) {
      setError("Please enter a question.");
      return;
    }

    try {
      setLoading(true);
      const res = await askAI({ user_id: userId, question });
      const data = await res.json();

      if (!res.ok) throw new Error(data.detail || "AI failed");

      setAnswer(data.answer);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card">
        <h2>AI Nutrition Intelligence</h2>
        <p>
          Personalized answers using your profile, nutrition logs, and knowledge base
        </p>

        <textarea
          className="ask-ai-textarea"
          placeholder="e.g. Is paneer safe for fat loss with lactose intolerance?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />

        <button onClick={submit} disabled={loading}>
          {loading ? "Thinking..." : "Ask AI"}
        </button>

        {error && (
          <div className="soft-warning" style={{ marginTop: "14px" }}>
            ⚠️ {error}
          </div>
        )}

        {answer && (
          <div
            style={{
              marginTop: "24px",
              padding: "20px",
              borderRadius: "16px",
              background: "#ecfeff",
              border: "1px solid #14b8a6",
            }}
          >
            <h3 style={{ marginBottom: "12px", color: "#0f766e" }}>
              AI Answer
            </h3>
            <p
              style={{
                fontSize: "1.05rem",
                lineHeight: "1.7",
                color: "#0f172a",
              }}
            >
              {answer}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default AskAI;
