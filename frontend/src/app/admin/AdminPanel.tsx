import { useState, useEffect, useCallback } from "react";

// Resolves to the deployed backend URL in production (set VITE_API_URL in your host's env vars).
const API_BASE = import.meta.env.VITE_API_URL ?? "";

// ── Types ─────────────────────────────────────────────────────────────────────
interface WaitlistEntry {
  _id: string;
  name: string;
  email: string;
  businessType: string;
  language: string;
  createdAt: string;
}

interface CampaignEntry {
  _id: string;
  businessName: string;
  businessType: string;
  language: string;
  campaignTitle: string;
  instagramPost: string;
  whatsappBlast: string;
  bannerCopy: string;
  createdAt: string;
}

interface LanguageStat { _id: string; count: number; }

interface Stats {
  totalWaitlist: number;
  totalCampaigns: number;
  todaySignups: number;
  languageBreakdown: LanguageStat[];
  campaignLangBreakdown: LanguageStat[];
  recentSignups: { name: string; email: string; businessType: string; createdAt: string }[];
}

type Tab = "dashboard" | "waitlist" | "campaigns";
type SortDir = "asc" | "desc";

const SESSION_KEY = "aetrix_admin_key";
const LANG_COLORS: Record<string, string> = {
  English: "#3B82F6",
  Hinglish: "#F59E0B",
  Hindi: "#22C55E",
  Bengali: "#EC4899",
  Marathi: "#F97316",
  Telugu: "#06B6D4",
  Tamil: "#8B5CF6",
  Gujarati: "#EAB308",
  Urdu: "#14B8A6",
  Kannada: "#A855F7",
  Odia: "#F43F5E",
  Malayalam: "#10B981",
  Punjabi: "#6366F1",
};

// ── Helpers ───────────────────────────────────────────────────────────────────
function fmt(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  });
}

function fmtTime(dateStr: string) {
  return new Date(dateStr).toLocaleString("en-IN", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  });
}

// ── Admin Panel ───────────────────────────────────────────────────────────────
export default function AdminPanel() {
  const [adminKey, setAdminKey] = useState(sessionStorage.getItem(SESSION_KEY) || "");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginInput, setLoginInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<Tab>("dashboard");
  const [stats, setStats] = useState<Stats | null>(null);
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignEntry[]>([]);
  const [waitlistTotal, setWaitlistTotal] = useState(0);
  const [campaignsTotal, setCampaignsTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [expandedCampaign, setExpandedCampaign] = useState<string | null>(null);
  const [waitlistSort, setWaitlistSort] = useState<{ col: string; dir: SortDir }>({ col: "createdAt", dir: "desc" });
  const [campaignSort, setCampaignSort] = useState<{ col: string; dir: SortDir }>({ col: "createdAt", dir: "desc" });

  // Auto-login from session
  useEffect(() => {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (saved) attemptLogin(saved, true);
  }, []);

  async function attemptLogin(key: string, silent = false) {
    if (!silent) setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch(`${API_BASE}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      if (res.ok) {
        setAdminKey(key);
        setIsLoggedIn(true);
        sessionStorage.setItem(SESSION_KEY, key);
      } else if (!silent) {
        setLoginError("Invalid admin key. Access denied.");
      }
    } catch {
      if (!silent) setLoginError("Cannot reach server. Is the backend running?");
    } finally {
      if (!silent) setLoggingIn(false);
    }
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    setIsLoggedIn(false);
    setAdminKey("");
    setStats(null);
    setWaitlist([]);
    setCampaigns([]);
  }

  // ── API helpers ──────────────────────────────────────────────────────────────
  const apiFetch = useCallback((path: string) =>
    fetch(`${API_BASE}${path}`, { headers: { "x-admin-key": adminKey } }),
    [adminKey]
  );

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await apiFetch("/api/admin/stats");
      const data = await res.json();
      setStats(data);
    } catch {} finally {
      setStatsLoading(false);
    }
  }, [apiFetch]);

  const fetchWaitlist = useCallback(async (q = "", sort = "createdAt", dir: SortDir = "desc") => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/admin/waitlist?search=${encodeURIComponent(q)}&sort=${sort}&order=${dir}&limit=100`);
      const data = await res.json();
      setWaitlist(data.entries || []);
      setWaitlistTotal(data.total || 0);
    } catch {} finally {
      setLoading(false);
    }
  }, [apiFetch]);

  const fetchCampaigns = useCallback(async (q = "", sort = "createdAt", dir: SortDir = "desc") => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/admin/campaigns?search=${encodeURIComponent(q)}&sort=${sort}&order=${dir}&limit=100`);
      const data = await res.json();
      setCampaigns(data.campaigns || []);
      setCampaignsTotal(data.total || 0);
    } catch {} finally {
      setLoading(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    if (!isLoggedIn) return;
    fetchStats();
    fetchWaitlist();
    fetchCampaigns();
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    const t = setTimeout(() => {
      if (tab === "waitlist") fetchWaitlist(search, waitlistSort.col, waitlistSort.dir);
      if (tab === "campaigns") fetchCampaigns(search, campaignSort.col, campaignSort.dir);
    }, 300);
    return () => clearTimeout(t);
  }, [search, tab]);

  function handleWaitlistSort(col: string) {
    const dir = waitlistSort.col === col && waitlistSort.dir === "desc" ? "asc" : "desc";
    setWaitlistSort({ col, dir });
    fetchWaitlist(search, col, dir);
  }

  function handleCampaignSort(col: string) {
    const dir = campaignSort.col === col && campaignSort.dir === "desc" ? "asc" : "desc";
    setCampaignSort({ col, dir });
    fetchCampaigns(search, col, dir);
  }

  function exportCSV() {
    const hdr = ["Name", "Email", "Business Type", "Language", "Date Joined"];
    const rows = waitlist.map(e => [e.name, e.email, e.businessType, e.language, fmt(e.createdAt)]);
    const csv = [hdr, ...rows].map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = Object.assign(document.createElement("a"), {
      href: URL.createObjectURL(blob),
      download: "aetrix_waitlist.csv",
    });
    a.click();
  }

  // ── Shared styles ────────────────────────────────────────────────────────────
  const S = {
    bg: { background: "#030712", minHeight: "100vh", fontFamily: "'Inter', 'Segoe UI', sans-serif", color: "#F1F5F9" },
    card: {
      background: "rgba(15,23,42,0.8)",
      border: "1px solid rgba(51,65,85,0.5)",
      borderRadius: 16,
      backdropFilter: "blur(16px)",
    },
    input: {
      background: "rgba(255,255,255,0.05)",
      border: "1px solid rgba(51,65,85,0.6)",
      borderRadius: 10,
      color: "#F1F5F9",
      padding: "10px 14px",
      fontSize: 14,
      outline: "none",
      width: "100%",
      boxSizing: "border-box" as const,
    },
    btn: {
      background: "linear-gradient(135deg, #1D4ED8, #3B82F6)",
      color: "#fff",
      border: "none",
      borderRadius: 10,
      padding: "10px 20px",
      fontSize: 14,
      fontWeight: 600,
      cursor: "pointer",
      boxShadow: "0 0 20px rgba(59,130,246,0.35)",
    },
    ghost: {
      background: "rgba(255,255,255,0.04)",
      color: "#94A3B8",
      border: "1px solid rgba(51,65,85,0.4)",
      borderRadius: 8,
      padding: "8px 16px",
      fontSize: 13,
      fontWeight: 500,
      cursor: "pointer",
    },
    badge: (lang: string) => ({
      background: `${LANG_COLORS[lang] || "#6366F1"}22`,
      color: LANG_COLORS[lang] || "#6366F1",
      border: `1px solid ${LANG_COLORS[lang] || "#6366F1"}44`,
      borderRadius: 999,
      padding: "2px 10px",
      fontSize: 11,
      fontWeight: 600,
    }),
    th: {
      padding: "12px 16px",
      fontSize: 11,
      fontWeight: 700,
      color: "#475569",
      textTransform: "uppercase" as const,
      letterSpacing: "0.08em",
      textAlign: "left" as const,
      borderBottom: "1px solid rgba(51,65,85,0.4)",
      whiteSpace: "nowrap" as const,
      cursor: "pointer",
      userSelect: "none" as const,
    },
    td: {
      padding: "13px 16px",
      fontSize: 13,
      color: "#CBD5E1",
      borderBottom: "1px solid rgba(51,65,85,0.2)",
      verticalAlign: "top" as const,
    },
  };

  // ── LOGIN SCREEN ─────────────────────────────────────────────────────────────
  if (!isLoggedIn) {
    return (
      <div style={{ ...S.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {/* glow */}
        <div style={{ position: "fixed", top: 0, left: "50%", transform: "translateX(-50%)", width: 600, height: 400, background: "radial-gradient(ellipse, rgba(37,99,235,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ ...S.card, width: "100%", maxWidth: 420, padding: 40, position: "relative" }}>
          {/* Shield icon */}
          <div style={{ width: 56, height: 56, borderRadius: 16, background: "linear-gradient(135deg, #1D4ED8, #3B82F6)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24, fontSize: 24 }}>
            🛡️
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#F1F5F9", margin: "0 0 6px" }}>Aetrix Admin</h1>
          <p style={{ fontSize: 14, color: "#475569", margin: "0 0 32px" }}>Restricted access. Enter your admin key to continue.</p>

          <form onSubmit={e => { e.preventDefault(); attemptLogin(loginInput); }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#64748B", letterSpacing: "0.06em", display: "block", marginBottom: 8 }}>ADMIN KEY</label>
            <input
              id="admin-key-input"
              type="password"
              value={loginInput}
              onChange={e => setLoginInput(e.target.value)}
              placeholder="Enter your admin key..."
              style={{ ...S.input, marginBottom: 16 }}
              autoFocus
            />
            {loginError && (
              <p style={{ fontSize: 13, color: "#EF4444", margin: "0 0 16px", display: "flex", alignItems: "center", gap: 6 }}>
                ⚠️ {loginError}
              </p>
            )}
            <button id="admin-login-btn" type="submit" disabled={loggingIn || !loginInput} style={{ ...S.btn, width: "100%", padding: "12px 20px", opacity: loggingIn || !loginInput ? 0.6 : 1 }}>
              {loggingIn ? "Authenticating..." : "Access Admin Panel →"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ── STAT CARDS ────────────────────────────────────────────────────────────────
  const baseline = 12400;
  const totalDisplay = stats ? baseline + stats.totalWaitlist : baseline;
  const topLang = stats?.languageBreakdown.reduce((a, b) => a.count > b.count ? a : b, { _id: "—", count: 0 });

  // ── MAIN ADMIN PANEL ─────────────────────────────────────────────────────────
  return (
    <div style={S.bg}>
      {/* Background glow */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: 300, background: "radial-gradient(ellipse at 50% -30%, rgba(37,99,235,0.12) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />

      {/* ── Navbar ── */}
      <nav style={{ ...S.card, borderRadius: 0, borderLeft: "none", borderRight: "none", borderTop: "none", padding: "0 32px", display: "flex", alignItems: "center", gap: 0, position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(20px)" }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, paddingRight: 32, borderRight: "1px solid rgba(51,65,85,0.4)", marginRight: 24, height: 60 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg, #1D4ED8, #3B82F6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: "#fff" }}>AX</div>
          <span style={{ fontSize: 15, fontWeight: 700, color: "#F1F5F9" }}>Aetrix</span>
          <span style={{ fontSize: 11, color: "#3B82F6", fontWeight: 600, background: "rgba(59,130,246,0.1)", padding: "2px 8px", borderRadius: 999, border: "1px solid rgba(59,130,246,0.25)" }}>Admin</span>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, flex: 1 }}>
          {(["dashboard", "waitlist", "campaigns"] as Tab[]).map(t => (
            <button
              key={t}
              id={`admin-tab-${t}`}
              onClick={() => { setTab(t); setSearch(""); }}
              style={{
                background: tab === t ? "rgba(59,130,246,0.12)" : "transparent",
                color: tab === t ? "#3B82F6" : "#64748B",
                border: "none",
                borderBottom: tab === t ? "2px solid #3B82F6" : "2px solid transparent",
                padding: "20px 18px 18px",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                textTransform: "capitalize",
                transition: "all 0.15s",
              }}
            >
              {t === "dashboard" ? "📊 Dashboard" : t === "waitlist" ? `📋 Waitlist ${stats ? `(${stats.totalWaitlist})` : ""}` : `🚀 Campaigns ${stats ? `(${stats.totalCampaigns})` : ""}`}
            </button>
          ))}
        </div>

        {/* Refresh + Logout */}
        <div style={{ display: "flex", gap: 8 }}>
          <button id="admin-refresh-btn" onClick={() => { fetchStats(); fetchWaitlist(search); fetchCampaigns(search); }} style={S.ghost} title="Refresh data">↻ Refresh</button>
          <button id="admin-logout-btn" onClick={logout} style={{ ...S.ghost, color: "#EF4444", borderColor: "rgba(239,68,68,0.3)" }}>Logout</button>
        </div>
      </nav>

      {/* ── Main Content ── */}
      <main style={{ maxWidth: 1280, margin: "0 auto", padding: "32px 24px", position: "relative", zIndex: 1 }}>

        {/* ── DASHBOARD TAB ── */}
        {tab === "dashboard" && (
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: "#F1F5F9", margin: "0 0 24px" }}>Overview</h2>

            {/* Stat cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 32 }}>
              {[
                { label: "Total Waitlist", value: totalDisplay.toLocaleString("en-IN"), icon: "🧑‍💻", color: "#3B82F6", sub: `+${stats?.todaySignups ?? 0} today` },
                { label: "Campaigns Generated", value: (stats?.totalCampaigns ?? 0).toLocaleString("en-IN"), icon: "🚀", color: "#8B5CF6", sub: "All time" },
                { label: "Top Language", value: topLang?._id ?? "—", icon: "🌐", color: "#F59E0B", sub: `${topLang?.count ?? 0} signups` },
                { label: "New Today", value: (stats?.todaySignups ?? 0).toString(), icon: "📈", color: "#22C55E", sub: "Waitlist signups" },
              ].map(card => (
                <div key={card.label} style={{ ...S.card, padding: 24 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#475569", letterSpacing: "0.08em", textTransform: "uppercase" }}>{card.label}</span>
                    <span style={{ fontSize: 20 }}>{card.icon}</span>
                  </div>
                  <div style={{ fontSize: 32, fontWeight: 800, color: card.color, marginBottom: 4 }}>{statsLoading ? "..." : card.value}</div>
                  <div style={{ fontSize: 12, color: "#475569" }}>{card.sub}</div>
                </div>
              ))}
            </div>

            {/* Language breakdown + Recent signups */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 16 }}>
              {/* Language breakdown */}
              <div style={{ ...S.card, padding: 24 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: "#94A3B8", margin: "0 0 20px", letterSpacing: "0.05em" }}>WAITLIST LANGUAGE BREAKDOWN</h3>
                {stats?.languageBreakdown.length ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    {stats.languageBreakdown.map(l => {
                      const pct = Math.round((l.count / stats.totalWaitlist) * 100);
                      return (
                        <div key={l._id}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                            <span style={{ fontSize: 13, color: "#CBD5E1", fontWeight: 600 }}>{l._id}</span>
                            <span style={{ fontSize: 13, color: LANG_COLORS[l._id] || "#6366F1", fontWeight: 700 }}>{l.count} ({pct}%)</span>
                          </div>
                          <div style={{ height: 6, background: "rgba(255,255,255,0.05)", borderRadius: 999, overflow: "hidden" }}>
                            <div style={{ height: "100%", width: `${pct}%`, background: LANG_COLORS[l._id] || "#6366F1", borderRadius: 999, transition: "width 0.6s ease" }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p style={{ color: "#475569", fontSize: 13 }}>No data yet.</p>
                )}
              </div>

              {/* Recent signups */}
              <div style={{ ...S.card, padding: 24 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: "#94A3B8", margin: "0 0 20px", letterSpacing: "0.05em" }}>RECENT SIGNUPS</h3>
                {stats?.recentSignups.length ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {stats.recentSignups.map((s, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", background: "rgba(255,255,255,0.02)", borderRadius: 10, border: "1px solid rgba(51,65,85,0.3)" }}>
                        <div style={{ width: 36, height: 36, borderRadius: "50%", background: `linear-gradient(135deg, ${["#1D4ED8","#7C3AED","#0891B2","#059669","#D97706"][i % 5]}, ${["#3B82F6","#8B5CF6","#06B6D4","#10B981","#F59E0B"][i % 5]})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
                          {s.name.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: 13, fontWeight: 700, color: "#F1F5F9", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</p>
                          <p style={{ fontSize: 11, color: "#475569", margin: "2px 0 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.email}</p>
                        </div>
                        <span style={{ fontSize: 11, color: "#334155", flexShrink: 0 }}>{fmtTime(s.createdAt)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: "#475569", fontSize: 13 }}>No signups yet.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── WAITLIST TAB ── */}
        {tab === "waitlist" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: "#F1F5F9", margin: 0 }}>Waitlist</h2>
                <p style={{ fontSize: 13, color: "#475569", margin: "4px 0 0" }}>Showing {waitlist.length} of {waitlistTotal} entries</p>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <input
                  id="waitlist-search"
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search name, email, business..."
                  style={{ ...S.input, width: 260 }}
                />
                <button id="export-csv-btn" onClick={exportCSV} style={S.ghost}>⬇ Export CSV</button>
              </div>
            </div>

            <div style={{ ...S.card, overflow: "hidden" }}>
              {loading ? (
                <div style={{ padding: 40, textAlign: "center", color: "#475569" }}>Loading...</div>
              ) : waitlist.length === 0 ? (
                <div style={{ padding: 40, textAlign: "center", color: "#475569" }}>No entries found.</div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ background: "rgba(0,0,0,0.2)" }}>
                        <th style={{ ...S.th, width: 40 }}>#</th>
                        {[["name","Name"],["email","Email"],["businessType","Business Type"],["language","Language"],["createdAt","Date Joined"]].map(([col, label]) => (
                          <th key={col} style={S.th} onClick={() => handleWaitlistSort(col)}>
                            {label} {waitlistSort.col === col ? (waitlistSort.dir === "asc" ? "↑" : "↓") : ""}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {waitlist.map((entry, i) => (
                        <tr key={entry._id} style={{ transition: "background 0.1s" }}
                          onMouseEnter={e => (e.currentTarget.style.background = "rgba(59,130,246,0.04)")}
                          onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                          <td style={{ ...S.td, color: "#334155", fontSize: 12 }}>{i + 1}</td>
                          <td style={{ ...S.td, fontWeight: 600, color: "#F1F5F9" }}>{entry.name}</td>
                          <td style={{ ...S.td, color: "#94A3B8" }}>{entry.email}</td>
                          <td style={S.td}>{entry.businessType}</td>
                          <td style={S.td}><span style={S.badge(entry.language)}>{entry.language}</span></td>
                          <td style={{ ...S.td, color: "#475569", fontSize: 12 }}>{fmt(entry.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── CAMPAIGNS TAB ── */}
        {tab === "campaigns" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: "#F1F5F9", margin: 0 }}>Campaigns</h2>
                <p style={{ fontSize: 13, color: "#475569", margin: "4px 0 0" }}>Showing {campaigns.length} of {campaignsTotal} generated campaigns</p>
              </div>
              <input
                id="campaigns-search"
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search business, type, language..."
                style={{ ...S.input, width: 280 }}
              />
            </div>

            <div style={{ ...S.card, overflow: "hidden" }}>
              {loading ? (
                <div style={{ padding: 40, textAlign: "center", color: "#475569" }}>Loading...</div>
              ) : campaigns.length === 0 ? (
                <div style={{ padding: 40, textAlign: "center", color: "#475569" }}>No campaigns found.</div>
              ) : (
                <div>
                  {campaigns.map((c, i) => (
                    <div key={c._id}>
                      {/* Row */}
                      <div
                        id={`campaign-row-${i}`}
                        onClick={() => setExpandedCampaign(expandedCampaign === c._id ? null : c._id)}
                        style={{ display: "grid", gridTemplateColumns: "40px 1fr 140px 100px 110px 80px", alignItems: "center", gap: 0, padding: "14px 16px", borderBottom: "1px solid rgba(51,65,85,0.2)", cursor: "pointer", transition: "background 0.1s", background: expandedCampaign === c._id ? "rgba(59,130,246,0.06)" : "transparent" }}
                        onMouseEnter={e => { if (expandedCampaign !== c._id) e.currentTarget.style.background = "rgba(59,130,246,0.03)"; }}
                        onMouseLeave={e => { if (expandedCampaign !== c._id) e.currentTarget.style.background = "transparent"; }}
                      >
                        <span style={{ fontSize: 12, color: "#334155" }}>{i + 1}</span>
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 700, color: "#F1F5F9", margin: 0 }}>{c.businessName}</p>
                          <p style={{ fontSize: 11, color: "#475569", margin: "2px 0 0" }}>{c.businessType}</p>
                        </div>
                        <span style={S.badge(c.language)}>{c.language}</span>
                        <span style={{ fontSize: 11, color: "#475569" }}>{fmt(c.createdAt)}</span>
                        <span style={{ fontSize: 11, color: "#475569", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{c.campaignTitle.substring(0, 22)}…</span>
                        <span style={{ fontSize: 12, color: "#3B82F6", textAlign: "right" }}>
                          {expandedCampaign === c._id ? "▲ Close" : "▼ View"}
                        </span>
                      </div>

                      {/* Expanded campaign detail */}
                      {expandedCampaign === c._id && (
                        <div style={{ padding: "20px 24px", background: "rgba(0,0,0,0.25)", borderBottom: "1px solid rgba(51,65,85,0.3)" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                            {[
                              { label: "📣 Campaign Title", content: c.campaignTitle },
                              { label: "🎨 Banner Copy", content: c.bannerCopy },
                              { label: "📸 Instagram Post", content: c.instagramPost },
                              { label: "💬 WhatsApp Blast", content: c.whatsappBlast },
                            ].map(item => (
                              <div key={item.label} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(51,65,85,0.3)", borderRadius: 10, padding: 16 }}>
                                <p style={{ fontSize: 11, fontWeight: 700, color: "#475569", margin: "0 0 8px", letterSpacing: "0.06em", textTransform: "uppercase" }}>{item.label}</p>
                                <p style={{ fontSize: 12, color: "#CBD5E1", margin: 0, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{item.content}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
