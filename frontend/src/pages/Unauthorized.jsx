import { useNavigate } from "react-router-dom";

export default function Unauthorized() {
  const navigate = useNavigate();
  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "#F9F8F5", fontFamily: "'DM Sans', system-ui, sans-serif",
    }}>
      <div style={{ textAlign: "center", maxWidth: 360 }}>
        <p style={{ fontSize: 48, margin: "0 0 16px" }}>🔒</p>
        <h1 style={{ fontSize: 22, fontWeight: 600, color: "#1a1a18", margin: "0 0 8px" }}>
          Access Denied
        </h1>
        <p style={{ fontSize: 14, color: "#888780", margin: "0 0 24px" }}>
          This page is restricted to admins only.
          Your current role does not have permission to view it.
        </p>
        <button
          onClick={() => navigate("/")}
          style={{
            padding: "10px 24px", borderRadius: 10, border: "none",
            background: "#1D9E75", color: "#fff", fontSize: 14, fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Go Home
        </button>
      </div>
    </div>
  );
}
