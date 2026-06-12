import { useState, useEffect, useRef } from "react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";

// ─── Palette & tokens ─────────────────────────────────────────────────────────
const C = {
  bg: "#FAFAF8",
  surface: "#F5F3EE",
  border: "#E8E4DC",
  muted: "#C9C4BA",
  accent: "#C9B99A",
  accentDark: "#A89070",
  blue: "#7A8FA0",
  blueDark: "#4E6374",
  text: "#1A1A1A",
  textMid: "#4A4A45",
  textSoft: "#8A8880",
  good: "#7A9A7A",
  warn: "#C9A070",
  danger: "#C07070",
  gold: "#B8976A",
  goldLight: "#F7F0E6",
};

// ─── Persistence helpers ──────────────────────────────────────────────────────
function useLocal(key, init) {
  const [val, setVal] = useState(() => {
    try {
      const s = localStorage.getItem(key);
      return s ? JSON.parse(s) : (typeof init === "function" ? init() : init);
    } catch {
      return typeof init === "function" ? init() : init;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }, [key, val]);
  return [val, setVal];
}

// ─── Affirmations ─────────────────────────────────────────────────────────────
const DEFAULT_AFFIRMATIONS = [
  "Progress compounds through consistency.",
  "Small aligned actions create extraordinary outcomes.",
  "Calm execution is powerful execution.",
  "Discipline is self-trust in action.",
  "Consistency matters more than intensity.",
  "Clarity precedes momentum.",
  "You are building something that lasts.",
];

// ─── Date helpers ─────────────────────────────────────────────────────────────
const today = () => new Date().toISOString().slice(0, 10);
const fmt = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
const fmtFull = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// ─── Styled primitives ────────────────────────────────────────────────────────
const Card = ({ children, style, onClick, className = "" }) => (
  <div onClick={onClick} className={className} style={{
    background: "#fff", border: `1px solid ${C.border}`,
    borderRadius: 16, padding: "1.25rem",
    boxShadow: "0 1px 4px rgba(0,0,0,0.04)", transition: "box-shadow .2s",
    ...style,
  }}>{children}</div>
);

const Label = ({ children, style }) => (
  <span style={{
    fontSize: 11, fontWeight: 500, letterSpacing: "0.07em",
    textTransform: "uppercase", color: C.textSoft, ...style,
  }}>{children}</span>
);

const Heading = ({ children, size = 1, style }) => {
  const sizes = [28, 20, 16, 14];
  return (
    <div style={{ fontSize: sizes[size - 1], fontWeight: 500, color: C.text, lineHeight: 1.3, ...style }}>
      {children}
    </div>
  );
};

const Textarea = ({ value, onChange, placeholder, rows = 3, style }) => (
  <textarea
    value={value}
    onChange={e => onChange(e.target.value)}
    placeholder={placeholder}
    rows={rows}
    style={{
      width: "100%", border: `1px solid ${C.border}`, borderRadius: 10,
      padding: "0.7rem 0.9rem", fontSize: 14, color: C.text, background: C.surface,
      resize: "vertical", outline: "none", fontFamily: "inherit", lineHeight: 1.6,
      transition: "border .15s", boxSizing: "border-box", ...style,
    }}
  />
);

const Input = ({ value, onChange, placeholder, style }) => (
  <input
    value={value}
    onChange={e => onChange(e.target.value)}
    placeholder={placeholder}
    style={{
      width: "100%", border: `1px solid ${C.border}`, borderRadius: 10,
      padding: "0.6rem 0.9rem", fontSize: 14, color: C.text, background: C.surface,
      outline: "none", fontFamily: "inherit", boxSizing: "border-box", ...style,
    }}
  />
);

const Btn = ({ children, onClick, variant = "ghost", style, disabled }) => {
  const base = {
    padding: "0.5rem 1rem", borderRadius: 10, cursor: disabled ? "default" : "pointer",
    fontSize: 13, fontWeight: 500, border: "none", fontFamily: "inherit",
    transition: "all .15s", opacity: disabled ? 0.5 : 1, ...style,
  };
  const variants = {
    primary: { background: C.text, color: "#fff" },
    accent:  { background: C.accent, color: "#5A4030" },
    gold:    { background: C.gold, color: "#fff" },
    ghost:   { background: "transparent", color: C.textMid, border: `1px solid ${C.border}` },
    soft:    { background: C.surface, color: C.textMid },
    danger:  { background: "#FEF0F0", color: C.danger },
  };
  return (
    <button onClick={disabled ? undefined : onClick} style={{ ...base, ...variants[variant] }}>
      {children}
    </button>
  );
};

const Tag = ({ children, active, onClick, color }) => (
  <span onClick={onClick} style={{
    padding: "0.3rem 0.75rem", borderRadius: 20, fontSize: 12, fontWeight: 500, cursor: "pointer",
    background: active ? (color || C.text) : C.surface,
    color: active ? "#fff" : C.textMid,
    border: `1px solid ${active ? (color || C.text) : C.border}`,
    transition: "all .15s",
  }}>{children}</span>
);

// ─── Circular progress ring ───────────────────────────────────────────────────
const Ring = ({ pct, size = 160, stroke = 10, color = C.blueDark, children }) => {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * Math.min(pct, 1);
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.border} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color}
          strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          style={{ transition: "stroke-dasharray .6s cubic-bezier(.4,0,.2,1)" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center" }}>{children}</div>
    </div>
  );
};

// ─── Slider ──────────────────────────────────────────────────────────────────
const Slider = ({ value, onChange, min = 1, max = 10, label }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
    {label && <Label style={{ minWidth: 100 }}>{label}</Label>}
    <input type="range" min={min} max={max} value={value} onChange={e => onChange(+e.target.value)}
      style={{ flex: 1, accentColor: C.blueDark }} />
    <span style={{ fontSize: 14, fontWeight: 500, minWidth: 28, color: C.text }}>{value}</span>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
// ─── IDENTITY & GRATITUDE VIEW ───────────────────────────────────────────────
// ═════════════════════════════════════════════════════════════════════════════
function IdentityView() {
  const todayKey = today();

  // Daily identity entry (keyed by date)
  const [identityHistory, setIdentityHistory] = useLocal("calm_identity_history", []);

  // Master gratitude list (permanent, not daily)
  const [masterList, setMasterList] = useLocal("calm_identity_master", []);

  // UI local state
  const [newMasterItem, setNewMasterItem] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [selectedHistoryDay, setSelectedHistoryDay] = useState(null);

  // Get or create today's entry
  const todayEntry = identityHistory.find(e => e.date === todayKey) || {
    date: todayKey,
    identity: "",
    gratitudeText: "",
    evidence: "",
    chosenMasterItem: null,
    dailyExtraGratitude: "",
  };

  const updateToday = (fields) => {
    setIdentityHistory(prev => {
      const idx = prev.findIndex(e => e.date === todayKey);
      const updated = { ...todayEntry, ...fields, date: todayKey };
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = updated;
        return next;
      }
      return [...prev, updated];
    });
  };

  const addMasterItem = () => {
    const text = newMasterItem.trim();
    if (!text || masterList.length >= 10) return;
    setMasterList(prev => [...prev, { id: Date.now(), text, internalized: false }]);
    setNewMasterItem("");
  };

  const toggleInternalized = (id) => {
    setMasterList(prev => prev.map(item =>
      item.id === id ? { ...item, internalized: !item.internalized } : item
    ));
  };

  const removeMasterItem = (id) => {
    setMasterList(prev => prev.filter(item => item.id !== id));
  };

  const pastDays = identityHistory
    .filter(e => e.date !== todayKey && (e.identity || e.gratitudeText || e.evidence))
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date));

  const hasToday = !!(todayEntry.identity || todayEntry.gratitudeText || todayEntry.evidence);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* Header */}
      <div>
        <Heading size={1}>Identidade & Gratidão</Heading>
        <div style={{ fontSize: 14, color: C.textSoft, marginTop: 4 }}>
          Quem você assume ser hoje — e a gratidão que ancora essa identidade.
        </div>
      </div>

      {/* ── Registro do dia atual ─────────────────────────────────────── */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 8, height: 8, borderRadius: 4, background: C.gold }} />
        <Label style={{ color: C.gold }}>{fmtFull(todayKey)}</Label>
        {hasToday && (
          <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 10,
            background: C.goldLight, color: C.gold, border: `1px solid ${C.accent}` }}>
            Salvo ✓
          </span>
        )}
      </div>

      {/* Campo 1 – Identidade assumida hoje */}
      <Card style={{ borderLeft: `3px solid ${C.gold}` }}>
        <Label>Identidade assumida hoje</Label>
        <div style={{ fontSize: 12, color: C.textSoft, marginTop: 3, marginBottom: 10 }}>
          Escreva a identidade que você escolhe supor como já verdadeira agora.
        </div>
        <Input
          value={todayEntry.identity}
          onChange={v => updateToday({ identity: v })}
          placeholder='Ex: "Eu sou organizado e focado", "Eu sou disciplinado"...'
        />
        {todayEntry.identity && (
          <div style={{ marginTop: 12, padding: "0.8rem 1rem", background: C.goldLight,
            borderRadius: 10, border: `1px solid ${C.accent}` }}>
            <div style={{ fontSize: 15, fontWeight: 500, color: C.gold, fontStyle: "italic" }}>
              "{todayEntry.identity}"
            </div>
            <div style={{ fontSize: 11, color: C.textSoft, marginTop: 4 }}>
              Esta é sua identidade de hoje. Aja a partir dela.
            </div>
          </div>
        )}
      </Card>

      {/* Campo 2 – Gratidão como se já fosse verdade */}
      <Card>
        <Label>Gratidão como se já fosse verdade</Label>
        <div style={{ fontSize: 12, color: C.textSoft, marginTop: 3, marginBottom: 10 }}>
          Complete: "Sou grato por já ser [identidade] porque isso me permite..."
        </div>
        <Textarea
          value={todayEntry.gratitudeText}
          onChange={v => updateToday({ gratitudeText: v })}
          placeholder='Sou grato por já ser disciplinado porque isso me permite construir resultados reais dia após dia, sem depender de motivação...'
          rows={4}
        />
      </Card>

      {/* Campo 3 – Evidência do dia */}
      <Card>
        <Label>Evidência do dia</Label>
        <div style={{ fontSize: 12, color: C.textSoft, marginTop: 3, marginBottom: 10 }}>
          Uma situação real (passada ou de hoje) em que você demonstrou essa identidade.
        </div>
        <Textarea
          value={todayEntry.evidence}
          onChange={v => updateToday({ evidence: v })}
          placeholder="Descreva uma evidência concreta. Pode ser algo pequeno — o que importa é que é real..."
          rows={3}
        />
      </Card>

      {/* Campo 4 – Banco de gratidão + escolha do dia */}
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div>
            <Label>Banco de gratidão pessoal</Label>
            <div style={{ fontSize: 12, color: C.textSoft, marginTop: 2 }}>
              Itens permanentes de identidade e gratidão ({masterList.length}/10)
            </div>
          </div>
        </div>

        {/* Add new master item */}
        {masterList.length < 10 && (
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <Input
              value={newMasterItem}
              onChange={setNewMasterItem}
              placeholder='Ex: "Sou grato por ser disciplinado e consistente"'
              style={{ fontSize: 13 }}
            />
            <Btn variant="gold" onClick={addMasterItem} disabled={!newMasterItem.trim()}>
              Adicionar
            </Btn>
          </div>
        )}
        {masterList.length >= 10 && (
          <div style={{ fontSize: 12, color: C.textSoft, marginBottom: 10 }}>
            Limite de 10 itens atingido. Remova um para adicionar outro.
          </div>
        )}

        {/* Master list */}
        {masterList.length === 0 ? (
          <div style={{ textAlign: "center", padding: "1.25rem", color: C.textSoft, fontSize: 13,
            background: C.surface, borderRadius: 10, border: `1px dashed ${C.border}` }}>
            Adicione itens de gratidão acima para construir seu banco pessoal.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {masterList.map(item => {
              const isChosen = todayEntry.chosenMasterItem === item.id;
              return (
                <div key={item.id} style={{
                  display: "flex", alignItems: "flex-start", gap: 10, padding: "0.75rem",
                  borderRadius: 10, border: `1px solid ${isChosen ? C.gold : C.border}`,
                  background: isChosen ? C.goldLight : C.surface,
                  transition: "all .15s",
                }}>
                  {/* Internalized checkbox */}
                  <div
                    onClick={() => toggleInternalized(item.id)}
                    title={item.internalized ? "Internalizado" : "Marcar como internalizado"}
                    style={{
                      width: 18, height: 18, borderRadius: 5, flexShrink: 0, cursor: "pointer",
                      border: `1.5px solid ${item.internalized ? C.good : C.muted}`,
                      background: item.internalized ? C.good : "transparent",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      marginTop: 1, transition: "all .15s",
                    }}>
                    {item.internalized && <span style={{ color: "#fff", fontSize: 11, lineHeight: 1 }}>✓</span>}
                  </div>

                  {/* Text */}
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: 13, color: item.internalized ? C.textSoft : C.textMid,
                      textDecoration: item.internalized ? "line-through" : "none",
                      lineHeight: 1.5,
                    }}>
                      {item.text}
                    </div>
                    {item.internalized && (
                      <span style={{ fontSize: 10, color: C.good }}>✓ Internalizado</span>
                    )}
                  </div>

                  {/* Choose for today */}
                  <Btn
                    variant={isChosen ? "gold" : "soft"}
                    style={{ fontSize: 11, padding: "3px 10px", flexShrink: 0 }}
                    onClick={() => updateToday({ chosenMasterItem: isChosen ? null : item.id })}
                  >
                    {isChosen ? "Escolhido ✓" : "Reforçar hoje"}
                  </Btn>

                  {/* Remove */}
                  <button
                    onClick={() => removeMasterItem(item.id)}
                    style={{ background: "none", border: "none", cursor: "pointer",
                      color: C.muted, fontSize: 16, lineHeight: 1, padding: "2px 4px",
                      flexShrink: 0, transition: "color .15s" }}
                    title="Remover">
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Daily extra gratitude (temporary, for this day only) */}
        {todayEntry.chosenMasterItem && (
          <div style={{ marginTop: 14 }}>
            <Label style={{ marginBottom: 6, display: "block" }}>
              Reflexão adicional para o item escolhido (opcional)
            </Label>
            <Textarea
              value={todayEntry.dailyExtraGratitude}
              onChange={v => updateToday({ dailyExtraGratitude: v })}
              placeholder="Desenvolva sua gratidão por esse item específico hoje..."
              rows={2}
            />
          </div>
        )}
      </Card>

      {/* ── Histórico de dias anteriores ──────────────────────────────── */}
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Label>Histórico de dias anteriores</Label>
          {pastDays.length > 0 && (
            <Btn variant="soft" style={{ fontSize: 12, padding: "4px 12px" }}
              onClick={() => { setShowHistory(h => !h); setSelectedHistoryDay(null); }}>
              {showHistory ? "Ocultar" : `Ver ${pastDays.length} dia${pastDays.length > 1 ? "s" : ""} anterior${pastDays.length > 1 ? "es" : ""}`}
            </Btn>
          )}
        </div>

        {pastDays.length === 0 && (
          <div style={{ fontSize: 13, color: C.textSoft, marginTop: 10 }}>
            Nenhum registro anterior ainda. Preencha hoje e volte amanhã.
          </div>
        )}

        {showHistory && pastDays.length > 0 && (
          <div style={{ marginTop: 14 }}>
            {/* List of past days */}
            {selectedHistoryDay === null ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {pastDays.map(entry => (
                  <div
                    key={entry.date}
                    onClick={() => setSelectedHistoryDay(entry.date)}
                    style={{
                      padding: "0.85rem", borderRadius: 10, border: `1px solid ${C.border}`,
                      background: C.surface, cursor: "pointer", transition: "all .15s",
                      display: "flex", alignItems: "flex-start", gap: 12,
                    }}>
                    <div style={{ flexShrink: 0 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: C.gold }}>{fmt(entry.date)}</div>
                      <div style={{ width: 8, height: 8, borderRadius: 4,
                        background: entry.identity ? C.gold : C.border, marginTop: 5, marginLeft: 0 }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      {entry.identity && (
                        <div style={{ fontSize: 13, fontWeight: 500, color: C.textMid,
                          fontStyle: "italic", marginBottom: 3 }}>
                          "{entry.identity.slice(0, 70)}{entry.identity.length > 70 ? "..." : ""}"
                        </div>
                      )}
                      {entry.gratitudeText && (
                        <div style={{ fontSize: 12, color: C.textSoft, lineHeight: 1.5 }}>
                          {entry.gratitudeText.slice(0, 90)}{entry.gratitudeText.length > 90 ? "..." : ""}
                        </div>
                      )}
                    </div>
                    <span style={{ fontSize: 11, color: C.muted, flexShrink: 0 }}>Ver →</span>
                  </div>
                ))}
              </div>
            ) : (
              /* Detail view of a selected past day */
              (() => {
                const entry = pastDays.find(e => e.date === selectedHistoryDay);
                if (!entry) return null;
                return (
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                      <Btn variant="ghost" style={{ fontSize: 12, padding: "4px 10px" }}
                        onClick={() => setSelectedHistoryDay(null)}>
                        ← Voltar
                      </Btn>
                      <Label style={{ color: C.gold }}>{fmtFull(entry.date)}</Label>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      {entry.identity && (
                        <div style={{ padding: "0.85rem", borderRadius: 10, background: C.goldLight,
                          border: `1px solid ${C.accent}` }}>
                          <Label style={{ marginBottom: 6, display: "block" }}>Identidade assumida</Label>
                          <div style={{ fontSize: 15, fontWeight: 500, color: C.gold, fontStyle: "italic" }}>
                            "{entry.identity}"
                          </div>
                        </div>
                      )}
                      {entry.gratitudeText && (
                        <div style={{ padding: "0.85rem", borderRadius: 10, background: C.surface,
                          border: `1px solid ${C.border}` }}>
                          <Label style={{ marginBottom: 6, display: "block" }}>Gratidão como já verdade</Label>
                          <div style={{ fontSize: 13, color: C.textMid, lineHeight: 1.7 }}>
                            {entry.gratitudeText}
                          </div>
                        </div>
                      )}
                      {entry.evidence && (
                        <div style={{ padding: "0.85rem", borderRadius: 10, background: C.surface,
                          border: `1px solid ${C.border}` }}>
                          <Label style={{ marginBottom: 6, display: "block" }}>Evidência registrada</Label>
                          <div style={{ fontSize: 13, color: C.textMid, lineHeight: 1.7 }}>
                            {entry.evidence}
                          </div>
                        </div>
                      )}
                      {entry.dailyExtraGratitude && (
                        <div style={{ padding: "0.85rem", borderRadius: 10, background: C.surface,
                          border: `1px solid ${C.border}` }}>
                          <Label style={{ marginBottom: 6, display: "block" }}>Reflexão adicional</Label>
                          <div style={{ fontSize: 13, color: C.textMid, lineHeight: 1.7 }}>
                            {entry.dailyExtraGratitude}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        )}
      </Card>

      {/* Inspirational footer */}
      <div style={{ textAlign: "center", padding: "1rem 0 0.5rem", color: C.muted, fontSize: 12,
        letterSpacing: "0.03em" }}>
        ○ Tudo salvo automaticamente · A identidade se solidifica pela repetição diária
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// ─── MAIN APP ────────────────────────────────────────────────────────────────
// ═════════════════════════════════════════════════════════════════════════════
export default function CalmExecutionOS() {
  const [view, setView] = useState("home");

  // ── Daily data ──
  const [daily, setDaily] = useLocal(`calm_daily_${today()}`, {
    intention: "", focus: "", priorities: ["", "", ""],
    affirmIndex: 0,
    nightReflection: { wellToday: "", betterTomorrow: "", topTier: "" },
    scores: { execution: 5, focus: 5, regulation: 5 },
    focusTags: [],
    focusNote: "", focusTrigger: "", focusEmotion: "", focusHelp: "",
    mood: null,
    customAffirmation: "",
  });

  const [affirmations, setAffirmations] = useLocal("calm_affirmations", DEFAULT_AFFIRMATIONS);
  const [customAffirm, setCustomAffirm] = useState("");

  // ── Project planner ──
  const [projects, setProjects] = useLocal("calm_projects", []);
  const [newProject, setNewProject] = useState({ name: "", objective: "", outcome: "", difficulty: 3, timeHours: 10 });
  const [generatingPlan, setGeneratingPlan] = useState(false);

  // ── Timer ──
  const [timerState, setTimerState] = useLocal("calm_timer", { sessions: [], sessionDuration: 25 });
  const [timerActive, setTimerActive] = useState(false);
  const [timerSecs, setTimerSecs] = useState(timerState.sessionDuration * 60);
  const [timerPaused, setTimerPaused] = useState(false);
  const timerRef = useRef(null);

  // ── Reflection history ──
  const [history, setHistory] = useLocal("calm_history", []);
  const [searchQ, setSearchQ] = useState("");

  // ── Anchor ──
  const [anchor, setAnchor] = useLocal("calm_anchor", { message: "", purpose: "", image: null });

  // ── Emotional state ──
  const [breathPhase, setBreathPhase] = useState(null);
  const breathRef = useRef(null);

  // Auto-save daily to history on any change
  useEffect(() => {
    setHistory(prev => {
      const idx = prev.findIndex(d => d.date === today());
      const entry = { date: today(), ...daily };
      if (idx >= 0) { const next = [...prev]; next[idx] = entry; return next; }
      return [...prev, entry];
    });
  }, [daily]);

  // Timer logic
  useEffect(() => {
    if (timerActive && !timerPaused) {
      timerRef.current = setInterval(() => {
        setTimerSecs(s => {
          if (s <= 1) {
            clearInterval(timerRef.current);
            setTimerActive(false);
            setTimerState(prev => ({
              ...prev,
              sessions: [...prev.sessions, { date: today(), duration: prev.sessionDuration, ts: Date.now() }],
            }));
            setTimerSecs(timerState.sessionDuration * 60);
            return timerState.sessionDuration * 60;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [timerActive, timerPaused]);

  const fmtTimer = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const timerPct = 1 - timerSecs / (timerState.sessionDuration * 60);
  const currentAffirm = affirmations[daily.affirmIndex % affirmations.length] || affirmations[0];

  // Breathing exercise
  const startBreath = () => {
    setBreathPhase("inhale");
    let phase = 0;
    const seq = [
      { label: "Inhale", dur: 4000 }, { label: "Hold", dur: 4000 },
      { label: "Exhale", dur: 6000 }, { label: "Rest", dur: 2000 },
    ];
    let count = 0;
    const run = () => {
      setBreathPhase(seq[phase].label.toLowerCase());
      breathRef.current = setTimeout(() => {
        phase = (phase + 1) % 4;
        count++;
        if (count < 16) run(); else setBreathPhase(null);
      }, seq[phase].dur);
    };
    run();
  };

  // Generate 7-day plan
  const generatePlan = () => {
    if (!newProject.name || !newProject.objective) return;
    setGeneratingPlan(true);
    const hoursPerDay = newProject.timeHours / 7;
    const templates = [
      `Research & orient: understand scope of "${newProject.objective}"`,
      `Outline & structure: map key components`,
      `Deep work block 1: build foundational draft`,
      `Review & refine: assess progress, adjust approach`,
      `Deep work block 2: expand and develop`,
      `Integration: connect all pieces coherently`,
      `Polish & finalize: review against "${newProject.outcome}"`,
    ];
    setTimeout(() => {
      const plan = days.map((day, i) => ({
        day,
        tasks: [{
          id: Date.now() + i,
          text: templates[i],
          estimated: Math.round(hoursPerDay * 60),
          done: false,
          notes: "",
          subtasks: [],
          timerSecs: 0,
        }],
      }));
      setProjects(prev => [...prev, { id: Date.now(), ...newProject, plan, created: today() }]);
      setNewProject({ name: "", objective: "", outcome: "", difficulty: 3, timeHours: 10 });
      setGeneratingPlan(false);
    }, 900);
  };

  // Trend data
  const trendData = history.slice(-14).map(d => ({
    date: fmt(d.date),
    execution: d.scores?.execution ?? 0,
    focus: d.scores?.focus ?? 0,
    regulation: d.scores?.regulation ?? 0,
    avg: Math.round(((d.scores?.execution ?? 0) + (d.scores?.focus ?? 0) + (d.scores?.regulation ?? 0)) / 3),
  }));

  const totalFocusMin = timerState.sessions.reduce((a, s) => a + s.duration, 0);
  const todaySessions = timerState.sessions.filter(s => s.date === today()).length;

  const moods = [
    { id: "calm", label: "Calm", emoji: "○" },
    { id: "focused", label: "Focused", emoji: "◎" },
    { id: "anxious", label: "Anxious", emoji: "△" },
    { id: "tired", label: "Tired", emoji: "◻" },
    { id: "energized", label: "Energized", emoji: "◈" },
    { id: "overwhelmed", label: "Overwhelmed", emoji: "◇" },
  ];

  const distractionTags = [
    "Avoidance", "Perfectionism", "Fatigue", "Anxiety",
    "Overwhelm", "Lack of clarity", "External interruption", "Emotional discomfort",
  ];

  const reframingPrompts = [
    "What is actually within my control right now?",
    "What is one small stabilizing action I can take?",
    "What would I tell a trusted friend in this moment?",
    "What assumption am I making that might not be true?",
  ];

  // ── Navigation ──────────────────────────────────────────────────────────────
  const navItems = [
    { id: "home",       label: "Today",       icon: "◎" },
    { id: "identity",   label: "Identidade",  icon: "◆" },
    { id: "planner",    label: "Planner",      icon: "⊞" },
    { id: "execution",  label: "Execution",    icon: "◷" },
    { id: "awareness",  label: "Awareness",    icon: "◬" },
    { id: "regulation", label: "Regulation",   icon: "◁" },
    { id: "night",      label: "Reflection",   icon: "◑" },
    { id: "analytics",  label: "Analytics",    icon: "◻" },
    { id: "anchor",     label: "Anchor",       icon: "◈" },
  ];

  const setD     = (field, value) => setDaily(prev => ({ ...prev, [field]: value }));
  const setNight = (field, value) => setDaily(prev => ({ ...prev, nightReflection: { ...prev.nightReflection, [field]: value } }));
  const setScore = (field, value) => setDaily(prev => ({ ...prev, scores: { ...prev.scores, [field]: value } }));
  const toggleTag = (tag) => setDaily(prev => ({
    ...prev,
    focusTags: prev.focusTags?.includes(tag)
      ? prev.focusTags.filter(t => t !== tag)
      : [...(prev.focusTags || []), tag],
  }));

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "'Inter', system-ui, sans-serif", display: "flex", flexDirection: "column" }}>

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header style={{ borderBottom: `1px solid ${C.border}`, background: "#fff", padding: "0 1.5rem",
        display: "flex", alignItems: "center", justifyContent: "space-between", height: 56,
        position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: C.text,
            display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>○</span>
          </div>
          <span style={{ fontSize: 15, fontWeight: 600, color: C.text, letterSpacing: "-0.01em" }}>
            Calm Execution OS
          </span>
        </div>
        <div style={{ fontSize: 12, color: C.textSoft }}>
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </div>
      </header>

      <div style={{ display: "flex", flex: 1 }}>

        {/* ── Sidebar ────────────────────────────────────────────────────── */}
        <nav style={{ width: 180, borderRight: `1px solid ${C.border}`, background: "#fff",
          padding: "1.25rem 0.75rem", display: "flex", flexDirection: "column", gap: 2,
          position: "sticky", top: 56, height: "calc(100vh - 56px)", overflowY: "auto" }}>
          {navItems.map(n => (
            <button key={n.id} onClick={() => setView(n.id)}
              style={{
                display: "flex", alignItems: "center", gap: 10, padding: "0.55rem 0.75rem",
                borderRadius: 10, border: "none", cursor: "pointer", fontFamily: "inherit",
                fontSize: 13, fontWeight: 500, textAlign: "left", transition: "all .15s",
                background: view === n.id ? C.surface : "transparent",
                color: view === n.id ? C.text : C.textSoft,
                borderLeft: view === n.id
                  ? `2px solid ${n.id === "identity" ? C.gold : C.accentDark}`
                  : "2px solid transparent",
              }}>
              <span style={{ fontSize: 14, color: n.id === "identity" && view === n.id ? C.gold : "inherit" }}>
                {n.icon}
              </span>
              {n.label}
            </button>
          ))}
          <div style={{ flex: 1 }} />
          <div style={{ padding: "0.75rem", borderRadius: 10, background: C.surface, marginTop: "auto" }}>
            <Label>Today's Scores</Label>
            <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 8 }}>
              {[["Ex", daily.scores?.execution], ["Fo", daily.scores?.focus], ["Re", daily.scores?.regulation]].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 11, color: C.textSoft }}>{k}</span>
                  <div style={{ display: "flex", gap: 2 }}>
                    {[...Array(10)].map((_, i) => (
                      <div key={i} style={{ width: 4, height: 4, borderRadius: 2,
                        background: i < v ? C.blueDark : C.border, transition: "background .2s" }} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </nav>

        {/* ── Main Content ────────────────────────────────────────────────── */}
        <main style={{ flex: 1, padding: "2rem 2rem 4rem", maxWidth: 860,
          overflowY: "auto", minHeight: "calc(100vh - 56px)" }}>

          {/* ══ IDENTITY & GRATITUDE ═══════════════════════════════════════ */}
          {view === "identity" && <IdentityView />}

          {/* ══ HOME ══════════════════════════════════════════════════════ */}
          {view === "home" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div>
                <Heading size={1}>
                  Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}.
                </Heading>
                <div style={{ fontSize: 14, color: C.textSoft, marginTop: 4 }}>
                  How do you choose to show up today?
                </div>
              </div>

              {/* Daily Intention */}
              <Card>
                <Label>Daily Intention</Label>
                <Textarea value={daily.intention} onChange={v => setD("intention", v)}
                  placeholder="How do I choose to show up today? Set your emotional and energetic intention..."
                  rows={4} style={{ marginTop: 10 }} />
              </Card>

              {/* Main Focus */}
              <Card>
                <Label>Main Focus</Label>
                <div style={{ fontSize: 13, color: C.textSoft, marginTop: 2, marginBottom: 8 }}>
                  The single highest-leverage thing today.
                </div>
                <Input value={daily.focus} onChange={v => setD("focus", v)}
                  placeholder="One clear focus statement for today..." />
              </Card>

              {/* Top 3 Priorities */}
              <Card>
                <Label>Top 3 Priorities</Label>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 24, height: 24, borderRadius: 6, border: `1px solid ${C.border}`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 11, fontWeight: 600, color: C.accentDark, flexShrink: 0 }}>
                        {i + 1}
                      </div>
                      <Input value={daily.priorities?.[i] ?? ""} onChange={v => {
                        const next = [...(daily.priorities || ["", "", ""])];
                        next[i] = v;
                        setD("priorities", next);
                      }} placeholder={`Priority ${i + 1}...`} />
                    </div>
                  ))}
                </div>
              </Card>

              {/* Affirmation */}
              <Card style={{ borderLeft: `3px solid ${C.accent}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <Label>Identity Reminder</Label>
                    <div style={{ fontSize: 16, fontWeight: 400, color: C.textMid, marginTop: 10, lineHeight: 1.6, fontStyle: "italic" }}>
                      "{currentAffirm}"
                    </div>
                  </div>
                  <Btn variant="soft" onClick={() => setD("affirmIndex", (daily.affirmIndex + 1) % affirmations.length)}>
                    Next ›
                  </Btn>
                </div>
                <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {affirmations.map((_, i) => (
                    <div key={i} style={{ width: 6, height: 6, borderRadius: 3, cursor: "pointer",
                      background: i === daily.affirmIndex % affirmations.length ? C.accentDark : C.border }}
                      onClick={() => setD("affirmIndex", i)} />
                  ))}
                </div>
                <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                  <Input value={customAffirm} onChange={setCustomAffirm}
                    placeholder="Add a custom affirmation..." style={{ fontSize: 13 }} />
                  <Btn variant="accent" onClick={() => {
                    if (customAffirm.trim()) {
                      setAffirmations(prev => [...prev, customAffirm.trim()]);
                      setCustomAffirm("");
                    }
                  }}>Add</Btn>
                </div>
              </Card>

              {/* Daily Scores */}
              <Card>
                <Label>Daily Score — {today()}</Label>
                <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 14 }}>
                  <Slider label="Execution"   value={daily.scores?.execution  ?? 5} onChange={v => setScore("execution",  v)} />
                  <Slider label="Focus"        value={daily.scores?.focus       ?? 5} onChange={v => setScore("focus",       v)} />
                  <Slider label="Regulation"   value={daily.scores?.regulation  ?? 5} onChange={v => setScore("regulation",  v)} />
                </div>
                <div style={{ marginTop: 16, display: "flex", gap: 8 }}>
                  {[["Execution", daily.scores?.execution, C.blueDark],
                    ["Focus",     daily.scores?.focus,      C.accentDark],
                    ["Regulation",daily.scores?.regulation, C.good]].map(([k, v, col]) => (
                    <div key={k} style={{ flex: 1, background: C.surface, borderRadius: 10, padding: "0.75rem", textAlign: "center" }}>
                      <div style={{ fontSize: 24, fontWeight: 500, color: col }}>{v}</div>
                      <Label style={{ color: C.textSoft }}>{k}</Label>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {/* ══ PLANNER ═══════════════════════════════════════════════════ */}
          {view === "planner" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <Heading size={1}>Weekly Project Planner</Heading>

              <Card>
                <Heading size={2} style={{ marginBottom: 16 }}>New Project Intention</Heading>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div>
                    <Label>Project Name</Label>
                    <Input value={newProject.name} onChange={v => setNewProject(p => ({ ...p, name: v }))}
                      placeholder="e.g. College Essays, Product Launch, Personal Website..."
                      style={{ marginTop: 6 }} />
                  </div>
                  <div>
                    <Label>Weekly Objective</Label>
                    <Input value={newProject.objective} onChange={v => setNewProject(p => ({ ...p, objective: v }))}
                      placeholder="What do you intend to accomplish this week?" style={{ marginTop: 6 }} />
                  </div>
                  <div>
                    <Label>Desired Outcome</Label>
                    <Input value={newProject.outcome} onChange={v => setNewProject(p => ({ ...p, outcome: v }))}
                      placeholder="What does success look like by end of week?" style={{ marginTop: 6 }} />
                  </div>
                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <Label>Difficulty (1–10)</Label>
                      <Slider value={newProject.difficulty} onChange={v => setNewProject(p => ({ ...p, difficulty: v }))} />
                    </div>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <Label>Hours Available</Label>
                      <Slider value={newProject.timeHours} onChange={v => setNewProject(p => ({ ...p, timeHours: v }))} min={1} max={40} />
                    </div>
                  </div>
                  <Btn variant="primary" onClick={generatePlan}
                    disabled={generatingPlan || !newProject.name || !newProject.objective}
                    style={{ alignSelf: "flex-start" }}>
                    {generatingPlan ? "Generating plan..." : "Generate 7-Day Plan →"}
                  </Btn>
                </div>
              </Card>

              {projects.map(proj => (
                <Card key={proj.id}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                    marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
                    <div>
                      <Heading size={2}>{proj.name}</Heading>
                      <div style={{ fontSize: 13, color: C.textSoft, marginTop: 2 }}>{proj.objective}</div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 20,
                        background: C.surface, color: C.textSoft, border: `1px solid ${C.border}` }}>
                        Diff: {proj.difficulty}/10
                      </span>
                      <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 20,
                        background: C.surface, color: C.textSoft, border: `1px solid ${C.border}` }}>
                        {proj.timeHours}h
                      </span>
                      <Btn variant="ghost" style={{ fontSize: 11, padding: "3px 10px" }}
                        onClick={() => setProjects(prev => prev.filter(p => p.id !== proj.id))}>
                        Remove
                      </Btn>
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
                    {proj.plan?.map((dayPlan, di) => (
                      <div key={di} style={{ background: C.surface, borderRadius: 10, padding: "0.6rem 0.5rem", minHeight: 100 }}>
                        <Label style={{ fontSize: 10 }}>{dayPlan.day}</Label>
                        {dayPlan.tasks.map(task => (
                          <div key={task.id} style={{ marginTop: 8 }}>
                            <div style={{ fontSize: 11, lineHeight: 1.4, cursor: "pointer",
                              color: task.done ? C.textSoft : C.textMid,
                              textDecoration: task.done ? "line-through" : "none" }}
                              onClick={() => {
                                setProjects(prev => prev.map(p => p.id !== proj.id ? p : {
                                  ...p, plan: p.plan.map((dp, dpi) => dpi !== di ? dp : {
                                    ...dp, tasks: dp.tasks.map(t => t.id !== task.id ? t : { ...t, done: !t.done }),
                                  }),
                                }));
                              }}>
                              <span style={{ color: task.done ? C.good : C.accentDark }}>
                                {task.done ? "✓" : "○"}
                              </span>{" "}{task.text}
                            </div>
                            <div style={{ fontSize: 10, color: C.textSoft, marginTop: 3 }}>~{task.estimated}m</div>
                          </div>
                        ))}
                        <Btn variant="soft" style={{ marginTop: 8, fontSize: 10, padding: "2px 6px", width: "100%" }}
                          onClick={() => {
                            const text = prompt("Add task:");
                            if (!text) return;
                            setProjects(prev => prev.map(p => p.id !== proj.id ? p : {
                              ...p, plan: p.plan.map((dp, dpi) => dpi !== di ? dp : {
                                ...dp, tasks: [...dp.tasks, { id: Date.now(), text, estimated: 30, done: false, notes: "", subtasks: [] }],
                              }),
                            }));
                          }}>+ task</Btn>
                      </div>
                    ))}
                  </div>

                  {(() => {
                    const allTasks = proj.plan?.flatMap(d => d.tasks) ?? [];
                    const doneTasks = allTasks.filter(t => t.done);
                    const pct = allTasks.length ? Math.round(doneTasks.length / allTasks.length * 100) : 0;
                    return (
                      <div style={{ marginTop: 14 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                          <Label>Progress</Label>
                          <span style={{ fontSize: 12, color: C.textSoft }}>{doneTasks.length}/{allTasks.length} tasks · {pct}%</span>
                        </div>
                        <div style={{ height: 6, background: C.border, borderRadius: 3 }}>
                          <div style={{ height: "100%", width: `${pct}%`, background: C.blueDark,
                            borderRadius: 3, transition: "width .4s" }} />
                        </div>
                      </div>
                    );
                  })()}
                </Card>
              ))}

              {projects.length === 0 && (
                <div style={{ textAlign: "center", padding: "3rem", color: C.textSoft, fontSize: 14 }}>
                  Create a project above to generate a 7-day strategic plan.
                </div>
              )}
            </div>
          )}

          {/* ══ EXECUTION ══════════════════════════════════════════════════ */}
          {view === "execution" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <Heading size={1}>Execution Tracker</Heading>

              <Card>
                <Heading size={2} style={{ marginBottom: 20 }}>Deep Work Session</Heading>
                <div style={{ display: "flex", alignItems: "center", gap: "2rem", flexWrap: "wrap" }}>
                  <Ring pct={timerPct} size={160} stroke={10} color={timerActive && !timerPaused ? C.blueDark : C.muted}>
                    <div style={{ fontSize: 28, fontWeight: 400, color: C.text, fontVariantNumeric: "tabular-nums" }}>
                      {fmtTimer(timerSecs)}
                    </div>
                    <Label>{timerActive ? (timerPaused ? "Paused" : "Focused") : "Ready"}</Label>
                  </Ring>

                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ marginBottom: 16 }}>
                      <Label>Session Duration (minutes)</Label>
                      <Slider value={timerState.sessionDuration} onChange={v => {
                        if (!timerActive) {
                          setTimerState(p => ({ ...p, sessionDuration: v }));
                          setTimerSecs(v * 60);
                        }
                      }} min={5} max={120} />
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {!timerActive ? (
                        <Btn variant="primary" onClick={() => {
                          setTimerActive(true); setTimerPaused(false);
                          setTimerSecs(timerState.sessionDuration * 60);
                        }}>Start Session</Btn>
                      ) : (
                        <>
                          <Btn variant="ghost" onClick={() => setTimerPaused(p => !p)}>
                            {timerPaused ? "Resume" : "Pause"}
                          </Btn>
                          <Btn variant="soft" onClick={() => {
                            setTimerActive(false); setTimerPaused(false);
                            setTimerSecs(timerState.sessionDuration * 60);
                          }}>Reset</Btn>
                        </>
                      )}
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ background: C.surface, borderRadius: 12, padding: "0.75rem 1.25rem", textAlign: "center" }}>
                      <div style={{ fontSize: 26, fontWeight: 500, color: C.blueDark }}>{todaySessions}</div>
                      <Label>Today's sessions</Label>
                    </div>
                    <div style={{ background: C.surface, borderRadius: 12, padding: "0.75rem 1.25rem", textAlign: "center" }}>
                      <div style={{ fontSize: 26, fontWeight: 500, color: C.accentDark }}>{totalFocusMin}</div>
                      <Label>Total minutes</Label>
                    </div>
                  </div>
                </div>
              </Card>

              {timerState.sessions.length > 0 && (
                <Card>
                  <Label>Session History</Label>
                  <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 6, maxHeight: 240, overflowY: "auto" }}>
                    {[...timerState.sessions].reverse().slice(0, 20).map((s, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
                        padding: "0.5rem 0", borderBottom: `1px solid ${C.border}` }}>
                        <span style={{ fontSize: 13, color: C.textMid }}>{fmt(s.date)} · {s.duration}min</span>
                        <span style={{ fontSize: 11, color: C.good }}>✓ Complete</span>
                      </div>
                    ))}
                  </div>
                  <Btn variant="danger" style={{ marginTop: 10, fontSize: 12 }}
                    onClick={() => setTimerState(p => ({ ...p, sessions: [] }))}>
                    Clear history
                  </Btn>
                </Card>
              )}

              <Card>
                <Heading size={2} style={{ marginBottom: 16 }}>Task Completion Overview</Heading>
                {projects.length > 0 ? projects.map(proj => {
                  const allT = proj.plan?.flatMap(d => d.tasks) ?? [];
                  const doneT = allT.filter(t => t.done);
                  const pct = allT.length ? Math.round(doneT.length / allT.length * 100) : 0;
                  return (
                    <div key={proj.id} style={{ marginBottom: 16 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                        <span style={{ fontSize: 14, fontWeight: 500 }}>{proj.name}</span>
                        <span style={{ fontSize: 13, color: C.textSoft }}>{pct}%</span>
                      </div>
                      <div style={{ height: 8, background: C.border, borderRadius: 4 }}>
                        <div style={{ height: "100%", width: `${pct}%`,
                          background: pct > 70 ? C.good : pct > 40 ? C.accentDark : C.blue,
                          borderRadius: 4, transition: "width .5s" }} />
                      </div>
                    </div>
                  );
                }) : (
                  <div style={{ color: C.textSoft, fontSize: 14 }}>No projects yet. Create one in the Planner.</div>
                )}
              </Card>
            </div>
          )}

          {/* ══ AWARENESS ══════════════════════════════════════════════════ */}
          {view === "awareness" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <Heading size={1}>Focus Awareness</Heading>
              <div style={{ fontSize: 14, color: C.textSoft }}>
                Understanding your distraction patterns builds self-regulation over time.
              </div>

              <Card>
                <Label>What's pulling your focus today?</Label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
                  {distractionTags.map(tag => (
                    <Tag key={tag} active={daily.focusTags?.includes(tag)} onClick={() => toggleTag(tag)}>
                      {tag}
                    </Tag>
                  ))}
                </div>
              </Card>

              <Card>
                <Label>Distraction Reflection</Label>
                <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 12 }}>
                  {[
                    ["What distracted me today?", "focusNote"],
                    ["What triggered the distraction?", "focusTrigger"],
                    ["What emotional state preceded it?", "focusEmotion"],
                    ["What would have helped?", "focusHelp"],
                  ].map(([q, field]) => (
                    <div key={field}>
                      <Label style={{ marginBottom: 6, display: "block" }}>{q}</Label>
                      <Textarea value={daily[field]} onChange={v => setD(field, v)}
                        placeholder="Reflect honestly..." rows={2} />
                    </div>
                  ))}
                </div>
              </Card>

              {history.length > 2 && (
                <Card style={{ borderLeft: `3px solid ${C.accent}` }}>
                  <Label>Pattern Summary</Label>
                  <div style={{ marginTop: 10 }}>
                    {(() => {
                      const allTags = history.flatMap(d => d.focusTags || []);
                      const counts = {};
                      allTags.forEach(t => { counts[t] = (counts[t] || 0) + 1; });
                      const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 4);
                      if (!sorted.length) return (
                        <div style={{ fontSize: 13, color: C.textSoft }}>Log distraction patterns to see trends.</div>
                      );
                      return (
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          <div style={{ fontSize: 13, color: C.textSoft, marginBottom: 4 }}>
                            Most frequent triggers across all entries:
                          </div>
                          {sorted.map(([tag, count]) => (
                            <div key={tag} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                              <span style={{ fontSize: 13, color: C.textMid }}>{tag}</span>
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <div style={{ width: 80, height: 4, background: C.border, borderRadius: 2 }}>
                                  <div style={{ height: "100%", width: `${Math.min(100, count * 25)}%`,
                                    background: C.blueDark, borderRadius: 2 }} />
                                </div>
                                <span style={{ fontSize: 11, color: C.textSoft }}>{count}x</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* ══ REGULATION ════════════════════════════════════════════════ */}
          {view === "regulation" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <Heading size={1}>Emotional Regulation Center</Heading>

              <Card>
                <Label>Emotional State Check-In</Label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
                  {moods.map(m => (
                    <button key={m.id} onClick={() => setD("mood", m.id)}
                      style={{
                        padding: "0.6rem 1.1rem", borderRadius: 24, cursor: "pointer",
                        fontFamily: "inherit", fontSize: 13, fontWeight: 500,
                        border: `1.5px solid ${daily.mood === m.id ? C.blueDark : C.border}`,
                        background: daily.mood === m.id ? C.surface : "#fff",
                        color: daily.mood === m.id ? C.blueDark : C.textMid,
                        transition: "all .15s", display: "flex", alignItems: "center", gap: 6,
                      }}>
                      <span style={{ fontSize: 16 }}>{m.emoji}</span> {m.label}
                    </button>
                  ))}
                </div>
              </Card>

              <Card>
                <Label>Breathing Reset</Label>
                <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: "2rem", flexWrap: "wrap" }}>
                  <div>
                    {breathPhase ? (
                      <div style={{ textAlign: "center" }}>
                        <div style={{
                          width: 100, height: 100, borderRadius: "50%", border: `2px solid ${C.blueDark}`,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          transition: "transform .5s",
                          transform: (breathPhase === "inhale" || breathPhase === "hold") ? "scale(1.2)" : "scale(1)",
                        }}>
                          <span style={{ fontSize: 12, color: C.blueDark, fontWeight: 500, textTransform: "capitalize" }}>
                            {breathPhase}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <Btn variant="soft" onClick={startBreath}>Start 4-4-6 Breathing</Btn>
                    )}
                    {breathPhase && (
                      <Btn variant="ghost" style={{ marginTop: 10, fontSize: 12 }}
                        onClick={() => { clearTimeout(breathRef.current); setBreathPhase(null); }}>
                        Stop
                      </Btn>
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontSize: 13, color: C.textSoft, lineHeight: 1.7 }}>
                      <strong style={{ color: C.textMid }}>Inhale</strong> 4s →{" "}
                      <strong style={{ color: C.textMid }}>Hold</strong> 4s →{" "}
                      <strong style={{ color: C.textMid }}>Exhale</strong> 6s →{" "}
                      <strong style={{ color: C.textMid }}>Rest</strong> 2s
                    </div>
                    <div style={{ fontSize: 12, color: C.textSoft, marginTop: 6 }}>
                      Activates the parasympathetic nervous system. Repeat 4 cycles.
                    </div>
                  </div>
                </div>
              </Card>

              <Card>
                <Label>Regulation Prompts</Label>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
                  {reframingPrompts.map((p, i) => (
                    <div key={i} style={{ padding: "0.85rem 1rem", background: C.surface, borderRadius: 10,
                      border: `1px solid ${C.border}`, fontSize: 14, color: C.textMid, lineHeight: 1.6,
                      borderLeft: `3px solid ${C.accent}` }}>
                      "{p}"
                    </div>
                  ))}
                </div>
              </Card>

              <Card style={{ background: "#FDFBF7", border: `1px solid ${C.accent}` }}>
                <Label>Assumption Reset</Label>
                <div style={{ fontSize: 12, color: C.textSoft, marginBottom: 14, marginTop: 4 }}>
                  Gently reframe your operating assumptions to align with where you're headed.
                </div>
                {[
                  ["What result am I choosing to assume?", "assumption_result"],
                  ["What identity supports this?", "assumption_identity"],
                  ["What evidence can I create today through action?", "assumption_evidence"],
                ].map(([q, field]) => (
                  <div key={field} style={{ marginBottom: 14 }}>
                    <Label style={{ display: "block", marginBottom: 6 }}>{q}</Label>
                    <Textarea value={daily[field] || ""} onChange={v => setD(field, v)}
                      placeholder="Reflect and anchor..." rows={2} />
                  </div>
                ))}
              </Card>
            </div>
          )}

          {/* ══ NIGHT REFLECTION ══════════════════════════════════════════ */}
          {view === "night" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div>
                <Heading size={1}>Night Reflection</Heading>
                <div style={{ fontSize: 14, color: C.textSoft, marginTop: 4 }}>
                  Close the day with honest self-awareness. No judgment — only data.
                </div>
              </div>

              <Card style={{ borderTop: `3px solid ${C.accent}` }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                  {[
                    ["What did I do well today?", "wellToday", "Acknowledge your wins, however small..."],
                    ["What can I do better tomorrow?", "betterTomorrow", "One honest improvement..."],
                    ["My top tier for tomorrow?", "topTier", "The single most important move tomorrow..."],
                  ].map(([q, field, ph]) => (
                    <div key={field}>
                      <Label style={{ fontSize: 13, letterSpacing: "0.03em" }}>{q}</Label>
                      <Textarea value={daily.nightReflection?.[field] || ""}
                        onChange={v => setNight(field, v)} placeholder={ph} rows={4}
                        style={{ marginTop: 8, background: "#FDFBF8" }} />
                    </div>
                  ))}
                </div>
              </Card>

              <div style={{ fontSize: 13, color: C.textSoft, textAlign: "center", padding: "0.5rem" }}>
                ○ Reflections save automatically as you type
              </div>

              {history.filter(d => d.date !== today() && d.nightReflection?.wellToday).length > 0 && (
                <Card>
                  <Label>Recent Reflections</Label>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12, maxHeight: 300, overflowY: "auto" }}>
                    {history.filter(d => d.date !== today() && d.nightReflection?.wellToday).slice(-5).reverse().map(d => (
                      <div key={d.date} style={{ padding: "0.8rem", background: C.surface, borderRadius: 10, border: `1px solid ${C.border}` }}>
                        <Label>{fmt(d.date)}</Label>
                        <div style={{ fontSize: 13, color: C.textMid, marginTop: 6, lineHeight: 1.5 }}>
                          <strong style={{ color: C.textSoft }}>Well: </strong>
                          {d.nightReflection.wellToday.slice(0, 120)}{d.nightReflection.wellToday.length > 120 ? "..." : ""}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* ══ ANALYTICS ═════════════════════════════════════════════════ */}
          {view === "analytics" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <Heading size={1}>Weekly Pattern Analysis</Heading>

              {trendData.length < 2 ? (
                <Card>
                  <div style={{ textAlign: "center", padding: "2rem", color: C.textSoft, fontSize: 14 }}>
                    Log daily scores for at least 2 days to see your trend analysis.
                  </div>
                </Card>
              ) : (
                <>
                  <Card>
                    <Label>Score Trends</Label>
                    <div style={{ marginTop: 16, height: 220 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={trendData}>
                          <defs>
                            <linearGradient id="gEx" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={C.blueDark} stopOpacity={0.15} />
                              <stop offset="95%" stopColor={C.blueDark} stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="gFo" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={C.accentDark} stopOpacity={0.15} />
                              <stop offset="95%" stopColor={C.accentDark} stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                          <XAxis dataKey="date" tick={{ fontSize: 11, fill: C.textSoft }} />
                          <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: C.textSoft }} />
                          <Tooltip contentStyle={{ borderRadius: 10, border: `1px solid ${C.border}`, fontSize: 12 }} />
                          <Area type="monotone" dataKey="execution"  stroke={C.blueDark}  fill="url(#gEx)" strokeWidth={2} name="Execution" />
                          <Area type="monotone" dataKey="focus"      stroke={C.accentDark} fill="url(#gFo)" strokeWidth={2} name="Focus" />
                          <Area type="monotone" dataKey="regulation" stroke={C.good}       fill="none"      strokeWidth={2} name="Regulation" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    <div style={{ display: "flex", gap: 16, marginTop: 12, flexWrap: "wrap" }}>
                      {[["Execution", C.blueDark], ["Focus", C.accentDark], ["Regulation", C.good]].map(([k, c]) => (
                        <div key={k} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <div style={{ width: 16, height: 3, background: c, borderRadius: 2 }} />
                          <span style={{ fontSize: 12, color: C.textSoft }}>{k}</span>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card>
                    <Label>Average Scores</Label>
                    <div style={{ marginTop: 16, height: 160 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={trendData.slice(-7)}>
                          <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                          <XAxis dataKey="date" tick={{ fontSize: 11, fill: C.textSoft }} />
                          <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: C.textSoft }} />
                          <Tooltip contentStyle={{ borderRadius: 10, border: `1px solid ${C.border}`, fontSize: 12 }} />
                          <Bar dataKey="avg" fill={C.blue} radius={[4, 4, 0, 0]} name="Daily Average" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                    {[
                      ["Avg Execution",   Math.round(trendData.reduce((a, d) => a + d.execution,  0) / trendData.length * 10) / 10],
                      ["Avg Focus",       Math.round(trendData.reduce((a, d) => a + d.focus,       0) / trendData.length * 10) / 10],
                      ["Avg Regulation",  Math.round(trendData.reduce((a, d) => a + d.regulation,  0) / trendData.length * 10) / 10],
                    ].map(([label, val]) => (
                      <Card key={label} style={{ textAlign: "center" }}>
                        <div style={{ fontSize: 28, fontWeight: 400, color: C.text }}>{val}</div>
                        <Label style={{ marginTop: 4 }}>{label}</Label>
                      </Card>
                    ))}
                  </div>
                </>
              )}

              <Card>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <Label>Reflection Timeline</Label>
                  <Input value={searchQ} onChange={setSearchQ} placeholder="Search entries..."
                    style={{ width: 200, fontSize: 12, padding: "0.4rem 0.7rem" }} />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 400, overflowY: "auto" }}>
                  {history
                    .filter(d => !searchQ || JSON.stringify(d).toLowerCase().includes(searchQ.toLowerCase()))
                    .slice().reverse()
                    .map(d => (
                      <div key={d.date} style={{ padding: "0.85rem", background: C.surface, borderRadius: 10,
                        border: `1px solid ${C.border}`, display: "flex", gap: 12, alignItems: "flex-start" }}>
                        <div style={{ width: 80, flexShrink: 0 }}>
                          <Label style={{ fontSize: 10 }}>{fmt(d.date)}</Label>
                          <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                            {[d.scores?.execution, d.scores?.focus, d.scores?.regulation].map((s, i) => (
                              <div key={i} style={{ width: 6, height: Math.max(4, (s || 0) * 2.4) + "px",
                                background: [C.blueDark, C.accentDark, C.good][i], borderRadius: 2, alignSelf: "flex-end" }} />
                            ))}
                          </div>
                        </div>
                        <div style={{ flex: 1 }}>
                          {d.intention && (
                            <div style={{ fontSize: 12, color: C.textSoft, marginBottom: 3 }}>
                              <strong>Intention: </strong>
                              {d.intention.slice(0, 80)}{d.intention.length > 80 ? "..." : ""}
                            </div>
                          )}
                          {d.nightReflection?.wellToday && (
                            <div style={{ fontSize: 12, color: C.textSoft }}>
                              <strong>Well: </strong>
                              {d.nightReflection.wellToday.slice(0, 80)}{d.nightReflection.wellToday.length > 80 ? "..." : ""}
                            </div>
                          )}
                          {d.focusTags?.length > 0 && (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 6 }}>
                              {d.focusTags.map(t => (
                                <span key={t} style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10,
                                  background: C.border, color: C.textSoft }}>{t}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  {history.filter(d => !searchQ || JSON.stringify(d).toLowerCase().includes(searchQ.toLowerCase())).length === 0 && (
                    <div style={{ textAlign: "center", padding: "1.5rem", color: C.textSoft, fontSize: 13 }}>
                      No entries found.
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}

          {/* ══ ANCHOR ════════════════════════════════════════════════════ */}
          {view === "anchor" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <Heading size={1}>Personal Anchor</Heading>
              <div style={{ fontSize: 14, color: C.textSoft }}>
                A quiet space to return to your deeper purpose.
              </div>

              <Card style={{ textAlign: "center" }}>
                <div style={{ width: "100%", maxWidth: 360, margin: "0 auto" }}>
                  {anchor.image ? (
                    <div>
                      <img src={anchor.image} alt="anchor" style={{ width: "100%", height: 200,
                        objectFit: "cover", borderRadius: 12, border: `1px solid ${C.border}` }} />
                      <Btn variant="ghost" style={{ marginTop: 10, fontSize: 12 }}
                        onClick={() => setAnchor(p => ({ ...p, image: null }))}>
                        Remove image
                      </Btn>
                    </div>
                  ) : (
                    <label style={{ display: "block", cursor: "pointer" }}>
                      <div style={{ height: 160, border: `2px dashed ${C.border}`, borderRadius: 12,
                        display: "flex", flexDirection: "column", alignItems: "center",
                        justifyContent: "center", gap: 8, color: C.textSoft }}>
                        <span style={{ fontSize: 24 }}>◈</span>
                        <span style={{ fontSize: 13 }}>Upload a meaningful image</span>
                        <span style={{ fontSize: 11 }}>Something that grounds you</span>
                      </div>
                      <input type="file" accept="image/*" style={{ display: "none" }} onChange={e => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = ev => setAnchor(p => ({ ...p, image: ev.target.result }));
                        reader.readAsDataURL(file);
                      }} />
                    </label>
                  )}
                </div>
              </Card>

              <Card style={{ background: "#FDFBF7", borderTop: `3px solid ${C.accent}` }}>
                <Label>Grounding Message</Label>
                <Textarea value={anchor.message} onChange={v => setAnchor(p => ({ ...p, message: v }))}
                  placeholder="Write a message to yourself for difficult moments. What do you need to remember when things feel heavy?"
                  rows={5} style={{ marginTop: 8 }} />
              </Card>

              <Card>
                <Label>Deeper Purpose</Label>
                <Textarea value={anchor.purpose} onChange={v => setAnchor(p => ({ ...p, purpose: v }))}
                  placeholder="Why does all of this matter? What are you building toward? What legacy are you creating?"
                  rows={4} style={{ marginTop: 8 }} />
              </Card>

              {(anchor.message || anchor.purpose) && (
                <div style={{ padding: "2rem", background: C.surface, borderRadius: 20,
                  border: `1px solid ${C.border}`, textAlign: "center" }}>
                  {anchor.message && (
                    <div style={{ fontSize: 16, fontStyle: "italic", color: C.textMid, lineHeight: 1.7,
                      marginBottom: anchor.purpose ? 16 : 0 }}>
                      "{anchor.message}"
                    </div>
                  )}
                  {anchor.purpose && (
                    <div style={{ fontSize: 13, color: C.textSoft, lineHeight: 1.6,
                      borderTop: anchor.message ? `1px solid ${C.border}` : "none",
                      paddingTop: anchor.message ? 16 : 0 }}>
                      {anchor.purpose}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ── Styles & Mobile nav ──────────────────────────────────────────── */}
      <style>{`
        @media (max-width: 640px) {
          nav { display: none !important; }
          .mobile-nav { display: flex !important; }
          main { padding: 1.25rem 1rem 5.5rem !important; }
        }
        * { box-sizing: border-box; }
        textarea:focus, input:focus { border-color: ${C.accentDark} !important; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${C.muted}; border-radius: 3px; }
        button:hover:not(:disabled) { opacity: 0.85; }
      `}</style>

      <div className="mobile-nav" style={{ display: "none", position: "fixed", bottom: 0, left: 0, right: 0,
        background: "#fff", borderTop: `1px solid ${C.border}`, padding: "0.4rem 0", zIndex: 100,
        justifyContent: "space-around", overflowX: "auto" }}>
        {navItems.map(n => (
          <button key={n.id} onClick={() => setView(n.id)}
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
              padding: "0.35rem 0.5rem", border: "none", background: "transparent", cursor: "pointer",
              color: view === n.id
                ? (n.id === "identity" ? C.gold : C.text)
                : C.textSoft,
              fontFamily: "inherit", flex: "0 0 auto", minWidth: 52 }}>
            <span style={{ fontSize: 15 }}>{n.icon}</span>
            <span style={{ fontSize: 8, fontWeight: 500, letterSpacing: "0.02em", whiteSpace: "nowrap" }}>
              {n.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
