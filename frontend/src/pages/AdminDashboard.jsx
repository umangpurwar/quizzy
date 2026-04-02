// admin dashboard component

import { useState } from "react";
import { createQuiz } from "../services/api";

const BADGE_META = {
  Beginner:       { icon: "★", color: "#0F6E56", bg: "#E1F5EE" },
  Expert:         { icon: "◆", color: "#533AB7", bg: "#EEEDFE" },
  "Active Learner": { icon: "●", color: "#993C1D", bg: "#FAECE7" },
};

const BadgePill = ({ label }) => {
  const meta = BADGE_META[label] || { icon: "•", color: "#5F5E5A", bg: "#F1EFE8" };
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 500,
      background: meta.bg, color: meta.color, border: `1px solid ${meta.color}22`,
    }}>
      <span style={{ fontSize: 10 }}>{meta.icon}</span>
      {label}
    </span>
  );
};

const emptyQuestion = () => ({
  id: crypto.randomUUID(),
  questionText: "",
  options: ["", "", "", ""],
  correctAnswer: 0,
});

const inputStyle = {
  width: "100%", boxSizing: "border-box",
  padding: "9px 12px", fontSize: 14,
  border: "1px solid #D3D1C7", borderRadius: 8,
  background: "#fff", color: "#2C2C2A",
  outline: "none", transition: "border-color 0.15s",
};

export default function AdminDashboard() {
  const [title, setTitle]           = useState("");
  const [description, setDesc]      = useState("");
  const [questions, setQuestions]   = useState([emptyQuestion()]);
  const [timeLimit, setTimeLimit]   = useState("");
  const [status, setStatus]         = useState(null);
  const [loading, setLoading]       = useState(false);

  const addQuestion = () => setQuestions(q => [...q, emptyQuestion()]);

  const removeQuestion = (id) =>
    setQuestions(q => q.length > 1 ? q.filter(x => x.id !== id) : q);

  const updateQuestion = (id, field, value) =>
    setQuestions(q => q.map(x => x.id === id ? { ...x, [field]: value } : x));

  const updateOption = (id, optIdx, value) =>
    setQuestions(q => q.map(x =>
      x.id === id
        ? { ...x, options: x.options.map((o, i) => i === optIdx ? value : o) }
        : x
    ));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    const empty = questions.some(
      q => !q.questionText.trim() || q.options.some(o => !o.trim())
    );
    if (empty) {
      setStatus({ type: "error", msg: "All question texts and options must be filled in." });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        timeLimit: timeLimit ? Number(timeLimit) : null,
        questions: questions.map(({ questionText, options, correctAnswer }) => ({
          questionText: questionText.trim(),
          options: options.map(o => o.trim()),
          correctAnswer: Number(correctAnswer),
        })),
      };

      const res = await createQuiz(payload);

      setStatus({ type: "success", msg: `Quiz "${res.data.data.quiz.title}" created successfully!` });
      setTitle(""); setDesc(""); setQuestions([emptyQuestion()]); setTimeLimit("");
    } catch (err) {
      setStatus({ type: "error", msg: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#F9F8F5",
      fontFamily: "'DM Sans', system-ui, sans-serif",
    }}>
      <div style={{
        background: "#fff", borderBottom: "1px solid #E8E6E0",
        padding: "20px 32px", display: "flex", alignItems: "center",
        justifyContent: "space-between",
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600, color: "#1a1a18", letterSpacing: "-0.3px" }}>
            Admin Dashboard
          </h1>
          <p style={{ margin: "2px 0 0", fontSize: 13, color: "#888780" }}>Create and manage quizzes</p>
        </div>
        <span style={{
          padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 500,
          background: "#EEEDFE", color: "#534AB7",
        }}>Admin</span>
      </div>

      <div style={{ maxWidth: 760, margin: "0 auto", padding: "32px 24px" }}>

        {status && (
          <div style={{
            padding: "12px 16px", borderRadius: 10, marginBottom: 24,
            fontSize: 14, fontWeight: 500,
            background: status.type === "success" ? "#EAF3DE" : "#FCEBEB",
            color: status.type === "success" ? "#27500A" : "#791F1F",
            border: `1px solid ${status.type === "success" ? "#C0DD97" : "#F7C1C1"}`,
          }}>
            {status.type === "success" ? "✓ " : "✕ "}{status.msg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{
            background: "#fff", border: "1px solid #E8E6E0",
            borderRadius: 14, padding: "24px", marginBottom: 20,
          }}>
            <h2 style={{ margin: "0 0 18px", fontSize: 16, fontWeight: 600, color: "#2C2C2A" }}>
              Quiz Details
            </h2>
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#444441", marginBottom: 6 }}>
                Title *
              </label>
              <input
                style={inputStyle} required
                placeholder="e.g. World History Quiz"
                value={title} onChange={e => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#444441", marginBottom: 6 }}>
                Description *
              </label>
              <textarea
                style={{ ...inputStyle, resize: "vertical", minHeight: 72 }} required
                placeholder="Brief description of the quiz..."
                value={description} onChange={e => setDesc(e.target.value)}
              />
            </div>
            <div style={{ marginTop: 14 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#444441", marginBottom: 6 }}>
                Time Limit (seconds)
              </label>
              <input
                style={inputStyle}
                type="number"
                min="1"
                placeholder="e.g. 60 (leave blank for no timer)"
                value={timeLimit}
                onChange={e => setTimeLimit(e.target.value)}
              />
            </div>
          </div>

          {questions.map((q, qIdx) => (
            <div key={q.id} style={{
              background: "#fff", border: "1px solid #E8E6E0",
              borderRadius: 14, padding: "24px", marginBottom: 16,
              position: "relative",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <span style={{
                  fontSize: 13, fontWeight: 600, color: "#534AB7",
                  background: "#EEEDFE", padding: "3px 10px", borderRadius: 20,
                }}>
                  Question {qIdx + 1}
                </span>
                {questions.length > 1 && (
                  <button type="button" onClick={() => removeQuestion(q.id)} style={{
                    border: "none", background: "none", cursor: "pointer",
                    fontSize: 13, color: "#A32D2D", padding: "4px 8px",
                    borderRadius: 6, transition: "background 0.15s",
                  }}>
                    Remove
                  </button>
                )}
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#444441", marginBottom: 6 }}>
                  Question Text *
                </label>
                <input
                  style={inputStyle} required
                  placeholder="Type your question..."
                  value={q.questionText}
                  onChange={e => updateQuestion(q.id, "questionText", e.target.value)}
                />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#444441", marginBottom: 10 }}>
                  Options (select the correct answer)
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {q.options.map((opt, optIdx) => (
                    <div key={optIdx} style={{
                      display: "flex", alignItems: "center", gap: 8,
                      padding: "8px 10px", borderRadius: 8,
                      border: q.correctAnswer === optIdx
                        ? "1.5px solid #1D9E75"
                        : "1px solid #D3D1C7",
                      background: q.correctAnswer === optIdx ? "#E1F5EE" : "#fff",
                      cursor: "pointer", transition: "all 0.15s",
                    }}
                      onClick={() => updateQuestion(q.id, "correctAnswer", optIdx)}
                    >
                      <div style={{
                        width: 16, height: 16, borderRadius: "50%", flexShrink: 0,
                        border: q.correctAnswer === optIdx ? "5px solid #1D9E75" : "1.5px solid #B4B2A9",
                        transition: "all 0.15s",
                      }} />
                      <input
                        style={{
                          flex: 1, border: "none", background: "transparent",
                          fontSize: 13, color: "#2C2C2A", outline: "none",
                        }}
                        required
                        placeholder={`Option ${optIdx + 1}`}
                        value={opt}
                        onChange={e => { e.stopPropagation(); updateOption(q.id, optIdx, e.target.value); }}
                        onClick={e => e.stopPropagation()}
                      />
                    </div>
                  ))}
                </div>
                <p style={{ fontSize: 12, color: "#888780", margin: "8px 0 0" }}>
                  Click a row to mark it as the correct answer
                </p>
              </div>
            </div>
          ))}

          <button
            type="button" onClick={addQuestion}
            style={{
              width: "100%", padding: "12px", marginBottom: 20,
              border: "1.5px dashed #B4B2A9", borderRadius: 12,
              background: "transparent", cursor: "pointer",
              fontSize: 14, color: "#5F5E5A", fontWeight: 500,
              transition: "all 0.15s",
            }}
          >
            + Add Another Question
          </button>

          <button
            type="submit" disabled={loading}
            style={{
              width: "100%", padding: "14px",
              background: loading ? "#9FE1CB" : "#1D9E75",
              border: "none", borderRadius: 12,
              color: "#fff", fontSize: 15, fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              transition: "background 0.2s",
              letterSpacing: "-0.2px",
            }}
          >
            {loading ? "Creating Quiz..." : `Publish Quiz  (${questions.length} question${questions.length !== 1 ? "s" : ""})`}
          </button>
        </form>
      </div>
    </div>
  );
}
