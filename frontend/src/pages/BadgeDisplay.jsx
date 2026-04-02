

const BADGE_META = {
  Beginner: {
    icon: "★",
    label: "Beginner",
    desc: "Completed your first quiz",
    text: "#27500A",
    bg: "#EAF3DE",
    border: "#C0DD97",
  },
  Expert: {
    icon: "◆",
    label: "Expert",
    desc: "Scored 80% or higher",
    text: "#3C3489",
    bg: "#EEEDFE",
    border: "#AFA9EC",
  },
  "Active Learner": {
    icon: "●",
    label: "Active Learner",
    desc: "Completed 5+ quizzes",
    text: "#712B13",
    bg: "#FAECE7",
    border: "#F0997B",
  },
};

const SIZE = {
  sm: { fontSize: 11, iconSize: 9, padding: "2px 8px", gap: 4 },
  md: { fontSize: 13, iconSize: 11, padding: "4px 12px", gap: 5 },
  lg: { fontSize: 14, iconSize: 13, padding: "6px 16px", gap: 6 },
};

export function BadgePill({ label, size = "md" }) {
  const meta = BADGE_META[label];
  const s = SIZE[size] || SIZE.md;

  if (!meta) return null;

  return (
    <span
      title={meta.desc}
      style={{
        display: "inline-flex", alignItems: "center", gap: s.gap,
        padding: s.padding, borderRadius: 20,
        fontSize: s.fontSize, fontWeight: 600,
        background: meta.bg, color: meta.text,
        border: `1px solid ${meta.border}`,
        userSelect: "none", whiteSpace: "nowrap",
      }}
    >
      <span style={{ fontSize: s.iconSize }}>{meta.icon}</span>
      {meta.label}
    </span>
  );
}

export function BadgeDisplay({ badges = [], size = "md", showEmpty = false }) {
  const earned = badges.filter(b => BADGE_META[b]);

  if (!earned.length) {
    if (!showEmpty) return null;
    return (
      <p style={{ fontSize: 13, color: "#888780", margin: 0, fontStyle: "italic" }}>
        No badges earned yet — keep quizzing!
      </p>
    );
  }

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {earned.map(b => <BadgePill key={b} label={b} size={size} />)}
    </div>
  );
}


export function BadgeToast({ badges = [], onDone }) {
  if (!badges.length) return null;

  return (
    <div
      style={{
        position: "fixed", bottom: 24, right: 24, zIndex: 1000,
        display: "flex", flexDirection: "column", gap: 10,
        animation: "slideUp 0.3s ease",
      }}
    >
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {badges.map(badge => {
        const meta = BADGE_META[badge];
        if (!meta) return null;
        return (
          <div key={badge} style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "14px 18px", borderRadius: 12,
            background: meta.bg, border: `1px solid ${meta.border}`,
            boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
            minWidth: 240,
          }}>
            <span style={{ fontSize: 20 }}>{meta.icon}</span>
            <div>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: meta.text }}>
                Badge Unlocked: {meta.label}
              </p>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: meta.text, opacity: 0.8 }}>
                {meta.desc}
              </p>
            </div>
            <button
              onClick={onDone}
              style={{
                marginLeft: "auto", border: "none", background: "none",
                cursor: "pointer", fontSize: 16, color: meta.text, opacity: 0.6,
                padding: 4,
              }}
            >×</button>
          </div>
        );
      })}
    </div>
  );
}

export default BadgeDisplay;
