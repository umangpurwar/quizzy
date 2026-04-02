// analytics page component

import { useState, useEffect, useRef } from "react";

const fmt = (dateStr) =>
  new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  });

const pctColor = (pct) => {
  if (pct >= 80) return { text: "#27500A", bg: "#EAF3DE", border: "#C0DD97" };
  if (pct >= 50) return { text: "#633806", bg: "#FAEEDA", border: "#FAC775" };
  return { text: "#791F1F", bg: "#FCEBEB", border: "#F7C1C1" };
};

function MiniBarChart({ attempts }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !attempts.length) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const W = canvas.offsetWidth, H = canvas.offsetHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    const pad = { top: 16, right: 16, bottom: 36, left: 36 };
    const chartW = W - pad.left - pad.right;
    const chartH = H - pad.top - pad.bottom;
    const max = 100;

    ctx.strokeStyle = "#E8E6E0"; ctx.lineWidth = 1;
    [0, 25, 50, 75, 100].forEach(v => {
      const y = pad.top + chartH - (v / max) * chartH;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(W - pad.right, y); ctx.stroke();
      ctx.fillStyle = "#888780"; ctx.font = "11px system-ui";
      ctx.textAlign = "right"; ctx.fillText(`${v}%`, pad.left - 6, y + 4);
    });

    const sliced = attempts.slice().reverse().slice(-12);
    const barW = Math.min(32, chartW / sliced.length - 6);

    sliced.forEach((a, i) => {
      const x = pad.left + (i / sliced.length) * chartW + (chartW / sliced.length - barW) / 2;
      const barH = (a.percentage / max) * chartH;
      const y = pad.top + chartH - barH;

      const isMax = a.percentage === Math.max(...sliced.map(s => s.percentage));
      ctx.fillStyle = isMax ? "#1D9E75" : "#9FE1CB";
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, [4, 4, 0, 0]);
      ctx.fill();

      ctx.fillStyle = "#888780"; ctx.font = "10px system-ui"; ctx.textAlign = "center";
      const label = a.quiz?.title?.substring(0, 8) + (a.quiz?.title?.length > 8 ? "…" : "") || "—";
      ctx.fillText(label, x + barW / 2, H - pad.bottom + 14);
    });
  }, [attempts]);

  if (!attempts.length) return null;

  return (
    <div style={{ background: "#fff", border: "1px solid #E8E6E0", borderRadius: 14, padding: 24, marginBottom: 24 }}>
      <h2 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 600, color: "#2C2C2A" }}>
        Performance Chart
        <span style={{ fontSize: 12, fontWeight: 400, color: "#888780", marginLeft: 8 }}>
          last {Math.min(12, attempts.length)} attempts
        </span>
      </h2>
      <canvas ref={canvasRef} style={{ width: "100%", height: 220, display: "block" }} />
    </div>
  );
}

function StatCard({ label, value, sub }) {
  return (
    <div style={{
      background: "#F5F4F0", borderRadius: 10, padding: "16px 18px",
      flex: "1 1 120px",
    }}>
      <p style={{ margin: 0, fontSize: 12, color: "#888780", fontWeight: 500 }}>{label}</p>
      <p style={{ margin: "4px 0 0", fontSize: 26, fontWeight: 600, color: "#1a1a18", letterSpacing: "-0.5px" }}>{value}</p>
      {sub && <p style={{ margin: "2px 0 0", fontSize: 12, color: "#888780" }}>{sub}</p>}
    </div>
  );
}

export default function Analytics() {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    const fetchAttempts = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("/api/attempts/my", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to fetch attempts");
        setAttempts(data.data.attempts || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAttempts();
  }, []);

  const bestPct   = attempts.length ? Math.max(...attempts.map(a => a.percentage)) : 0;
  const avgPct    = attempts.length
    ? Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length)
    : 0;
  const totalScore = attempts.reduce((s, a) => s + a.score, 0);
  const bestAttemptId = attempts.find(a => a.percentage === bestPct)?.id;

  return (
    <div style={{
      minHeight: "100vh", background: "#F9F8F5",
      fontFamily: "'DM Sans', system-ui, sans-serif",
    }}>
      <div style={{
        background: "#fff", borderBottom: "1px solid #E8E6E0",
        padding: "20px 32px",
      }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 600, color: "#1a1a18", letterSpacing: "-0.3px" }}>
          Score Analytics
        </h1>
        <p style={{ margin: "2px 0 0", fontSize: 13, color: "#888780" }}>
          Your quiz history and performance
        </p>
      </div>

      <div style={{ maxWidth: 820, margin: "0 auto", padding: "32px 24px" }}>

        {loading && (
          <div style={{ textAlign: "center", padding: 60, color: "#888780" }}>
            Loading your attempts…
          </div>
        )}
        {error && (
          <div style={{ padding: "14px 18px", borderRadius: 10, background: "#FCEBEB", color: "#791F1F", fontSize: 14 }}>
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            {attempts.length > 0 && (
              <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
                <StatCard label="Total Attempts"  value={attempts.length} />
                <StatCard label="Best Score"      value={`${bestPct}%`} />
                <StatCard label="Average Score"   value={`${avgPct}%`} />
                <StatCard label="Points Earned"   value={totalScore} />
              </div>
            )}

            {attempts.length >= 2 && <MiniBarChart attempts={attempts} />}

            {attempts.length === 0 ? (
              <div style={{
                textAlign: "center", padding: "60px 24px",
                background: "#fff", borderRadius: 14, border: "1px solid #E8E6E0",
              }}>
                <p style={{ margin: 0, fontWeight: 600, color: "#2C2C2A" }}>No attempts yet</p>
              </div>
            ) : (
              <div style={{ background: "#fff", border: "1px solid #E8E6E0", borderRadius: 14, overflow: "hidden" }}>
                <div style={{
                  padding: "14px 20px", borderBottom: "1px solid #E8E6E0",
                  display: "grid",
                  gridTemplateColumns: "1fr 80px 80px 90px",
                  gap: 12, fontSize: 12, fontWeight: 600,
                  color: "#888780", textTransform: "uppercase", letterSpacing: "0.05em",
                }}>
                  <span>Quiz</span>
                  <span style={{ textAlign: "center" }}>Score</span>
                  <span style={{ textAlign: "center" }}>Percent</span>
                  <span style={{ textAlign: "right" }}>Date</span>
                </div>

                {attempts.map((a) => {
                  const c = pctColor(a.percentage);
                  const isBest = a.id === bestAttemptId;
                  return (
                    <div key={a.id} style={{
                      padding: "14px 20px",
                      borderBottom: "1px solid #F1EFE8",
                      display: "grid",
                      gridTemplateColumns: "1fr 80px 80px 90px",
                      gap: 12, alignItems: "center",
                      background: isBest ? "#F5FBF8" : "transparent",
                      transition: "background 0.15s",
                    }}>
                      <div>
                        <p style={{ margin: 0, fontSize: 14, fontWeight: 500, color: "#1a1a18" }}>
                          {a.quiz?.title || "Unknown Quiz"}
                        </p>
                      </div>

                      <div style={{ textAlign: "center", fontSize: 14, fontWeight: 600, color: "#2C2C2A" }}>
                        {a.score}/{a.totalQuestions}
                      </div>

                      <div style={{ textAlign: "center" }}>
                        <span style={{
                          display: "inline-block",
                          padding: "3px 10px", borderRadius: 20, fontSize: 13, fontWeight: 600,
                          background: c.bg, color: c.text, border: `1px solid ${c.border}`,
                        }}>
                          {a.percentage}%
                        </span>
                      </div>

                      <div style={{ textAlign: "right", fontSize: 12, color: "#888780" }}>
                        {fmt(a.attemptedAt)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}