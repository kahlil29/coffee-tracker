import { useState, useEffect, useCallback } from "react";

const GRINDERS = ["Varia VS3"];
const METHODS = ["Espresso", "Pour Over"];
const MACHINES = ["Delonghi ECP33.21"];
const ROAST_LEVELS = ["Light", "Medium-Light", "Medium", "Medium-Dark", "Dark"];

const initialBean = { name: "", roaster: "", country: "", roastLevel: "Medium" };
const initialShot = {
  grinder: "Varia VS3", method: "Espresso", machine: "Delonghi ECP33.21",
  grindSize: "", doseWeight: "", shotTime: "", shotWeight: "", score: 5, notes: ""
};

const bg = "#0f0f0f", card = "#1a1a1a", card2 = "#222", border = "#2a2a2a", accent = "#c47f17";
const text = "#e5e5e5", textDim = "#888", textBright = "#fff";

const inputStyle = {
  width: "100%", padding: "10px 12px", background: card2, border: `1px solid ${border}`,
  borderRadius: 8, color: text, fontSize: 14, outline: "none", boxSizing: "border-box"
};
const selectStyle = {
  ...inputStyle, appearance: "none",
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%23888' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10z'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center"
};
const btnPrimary = {
  padding: "12px 24px", background: accent, color: "#fff", border: "none", borderRadius: 10,
  fontSize: 15, fontWeight: 600, cursor: "pointer", transition: "all 0.2s", width: "100%"
};
const btnOutline = {
  padding: "10px 16px", background: "transparent", color: accent, border: `1px solid ${accent}`,
  borderRadius: 8, fontSize: 14, cursor: "pointer", transition: "all 0.2s"
};

function Label({ htmlFor, children }) {
  return <label htmlFor={htmlFor} style={{ fontSize: 12, color: textDim, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4, display: "block" }}>{children}</label>;
}

function Field({ id, label, children }) {
  return <div style={{ marginBottom: 16 }}><Label htmlFor={id}>{label}</Label>{children}</div>;
}

function StarRating({ value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 2, alignItems: "center" }}>
      {[...Array(10)].map((_, i) => (
        <button key={i} type="button" onClick={() => onChange(i + 1)} style={{
          background: "none", border: "none", cursor: "pointer", fontSize: 22, padding: 0,
          color: i < value ? "#f59e0b" : "#374151", transition: "color 0.15s"
        }}>★</button>
      ))}
      <span style={{ marginLeft: 8, color: "#a1a1aa", fontSize: 14 }}>{value}/10</span>
    </div>
  );
}

function ShotCard({ s, beanId, beanName, onDelete, expanded, onToggle }) {
  const r = s.doseWeight && s.shotWeight ? (s.shotWeight / s.doseWeight).toFixed(1) : null;
  return (
    <div style={{ background: card2, borderRadius: 10, border: `1px solid ${border}`, overflow: "hidden", marginBottom: 8 }}>
      <div onClick={onToggle} style={{
        padding: "12px 16px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center"
      }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ color: accent, fontWeight: 700, fontSize: 18 }}>{s.score}/10</span>
          <span style={{ color: text, fontSize: 13 }}>{s.method} · Grind: {s.grindSize || "–"}</span>
          {s.method === "Espresso" && <span style={{ color: textDim, fontSize: 12 }}>{s.doseWeight || "?"}g → {s.shotWeight || "?"}g in {s.shotTime || "?"}s {r && `(1:${r})`}</span>}
          {beanName && <span style={{ color: textDim, fontSize: 11, fontStyle: "italic" }}>{beanName}</span>}
        </div>
        <span style={{ color: textDim, fontSize: 11 }}>{new Date(s.timestamp).toLocaleDateString()}</span>
      </div>
      {expanded && (
        <div style={{ padding: "0 16px 14px", borderTop: `1px solid ${border}` }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12, fontSize: 13 }}>
            <div><span style={{ color: textDim }}>Grinder:</span> <span style={{ color: text }}>{s.grinder}</span></div>
            <div><span style={{ color: textDim }}>Method:</span> <span style={{ color: text }}>{s.method}</span></div>
            {s.method === "Espresso" && <div><span style={{ color: textDim }}>Machine:</span> <span style={{ color: text }}>{s.machine}</span></div>}
            <div><span style={{ color: textDim }}>Dose:</span> <span style={{ color: text }}>{s.doseWeight || "–"}g</span></div>
            {s.method === "Espresso" && <>
              <div><span style={{ color: textDim }}>Yield:</span> <span style={{ color: text }}>{s.shotWeight || "–"}g</span></div>
              <div><span style={{ color: textDim }}>Time:</span> <span style={{ color: text }}>{s.shotTime || "–"}s</span></div>
            </>}
          </div>
          {s.notes && <div style={{ marginTop: 10, padding: 10, background: card, borderRadius: 6, fontSize: 13, color: text, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>💬 {s.notes}</div>}
          <button type="button" onClick={e => { e.stopPropagation(); onDelete(); }} style={{
            marginTop: 10, padding: "6px 14px", background: "transparent", color: "#ef4444",
            border: "1px solid #ef4444", borderRadius: 6, fontSize: 12, cursor: "pointer"
          }}>Delete Shot</button>
        </div>
      )}
    </div>
  );
}

function NavButton({ label, active, onClick }) {
  return (
    <button type="button" onClick={onClick} style={{
      padding: "8px 16px", background: active ? accent : "transparent", color: active ? "#fff" : textDim,
      border: `1px solid ${active ? accent : border}`, borderRadius: 20, fontSize: 13, cursor: "pointer",
      fontWeight: active ? 600 : 400, transition: "all 0.2s"
    }}>{label}</button>
  );
}

async function loadData() {
  try {
    const res = await fetch("/api/data");
    if (res.ok) return await res.json();
  } catch (e) { /* ignore */ }
  return null;
}

let saveTimeout = null;
function saveData(data) {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    fetch("/api/data", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    }).catch(() => {});
  }, 500);
}

export default function App() {
  const [beans, setBeans] = useState([]);
  const [bean, setBean] = useState({ ...initialBean });
  const [shot, setShot] = useState({ ...initialShot });
  const [activeBean, setActiveBean] = useState(null);
  const [view, setView] = useState("home");
  const [expandedShot, setExpandedShot] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadData().then(saved => {
      if (saved) {
        setBeans(saved.beans || []);
        setActiveBean(saved.activeBean || null);
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) saveData({ beans, activeBean });
  }, [beans, activeBean, loaded]);

  const updateBean = useCallback((k, v) => setBean(p => ({ ...p, [k]: v })), []);
  const updateShot = useCallback((k, v) => setShot(p => ({ ...p, [k]: v })), []);

  const saveBean = () => {
    if (!bean.name.trim()) return;
    const newBean = { ...bean, id: Date.now(), shots: [] };
    setBeans(p => [newBean, ...p]);
    setBean({ ...initialBean });
    setActiveBean(newBean.id);
    setView("log");
  };

  const logShot = () => {
    if (!activeBean) return;
    const entry = { ...shot, id: Date.now(), timestamp: new Date().toISOString() };
    setBeans(p => p.map(b => b.id === activeBean ? { ...b, shots: [entry, ...b.shots] } : b));
    setShot(p => ({ ...p, grindSize: "", doseWeight: "", shotTime: "", shotWeight: "", score: 5, notes: "" }));
  };

  const deleteBean = (id) => {
    setBeans(p => p.filter(b => b.id !== id));
    if (activeBean === id) { setActiveBean(null); setView("home"); }
  };

  const deleteShot = (beanId, shotId) => {
    setBeans(p => p.map(b => b.id === beanId ? { ...b, shots: b.shots.filter(s => s.id !== shotId) } : b));
  };

  const activeBeanData = beans.find(b => b.id === activeBean);
  const ratio = shot.doseWeight && shot.shotWeight ? (shot.shotWeight / shot.doseWeight).toFixed(1) : null;

  if (!loaded) return (
    <div style={{ minHeight: "100vh", background: bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center", color: textDim }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>☕</div>
        <div>Loading...</div>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: bg, color: text, fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <div style={{ maxWidth: 640, margin: "0 auto", padding: "20px 16px" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 32, marginBottom: 4 }}>☕</div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: textBright, margin: 0 }}>Coffee Dial-In Tracker</h1>
          <p style={{ fontSize: 13, color: textDim, margin: "4px 0 0" }}>Track beans, dial in your grind, perfect your cup</p>
        </div>

        {/* Nav */}
        <div style={{ display: "flex", gap: 8, marginBottom: 24, justifyContent: "center", flexWrap: "wrap" }}>
          <NavButton label="☕ Beans" active={view === "home"} onClick={() => setView("home")} />
          <NavButton label="+ Add Beans" active={view === "addBean"} onClick={() => setView("addBean")} />
          {activeBean && <NavButton label="⚙️ Log Shot" active={view === "log"} onClick={() => setView("log")} />}
          <NavButton label="📊 History" active={view === "history"} onClick={() => setView("history")} />
        </div>

        {/* Add Bean */}
        {view === "addBean" && (
          <div style={{ background: card, borderRadius: 14, padding: 24, border: `1px solid ${border}` }}>
            <h2 style={{ fontSize: 18, fontWeight: 600, color: textBright, margin: "0 0 20px" }}>New Coffee Beans</h2>
            <Field id="bean-name" label="Bean Name">
              <input id="bean-name" style={inputStyle} value={bean.name} onChange={e => updateBean("name", e.target.value)} placeholder="e.g. Ethiopia Yirgacheffe" />
            </Field>
            <Field id="bean-roaster" label="Roaster / Coffee Shop">
              <input id="bean-roaster" style={inputStyle} value={bean.roaster} onChange={e => updateBean("roaster", e.target.value)} placeholder="e.g. Blue Bottle" />
            </Field>
            <Field id="bean-country" label="Country of Origin">
              <input id="bean-country" style={inputStyle} value={bean.country} onChange={e => updateBean("country", e.target.value)} placeholder="e.g. Ethiopia" />
            </Field>
            <Field id="bean-roast" label="Roast Level">
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {ROAST_LEVELS.map(r => (
                  <button type="button" key={r} onClick={() => updateBean("roastLevel", r)} style={{
                    padding: "8px 14px", borderRadius: 20, fontSize: 13, cursor: "pointer", border: "none",
                    background: bean.roastLevel === r ? accent : card2, color: bean.roastLevel === r ? "#fff" : textDim,
                    fontWeight: bean.roastLevel === r ? 600 : 400, transition: "all 0.2s"
                  }}>{r}</button>
                ))}
              </div>
            </Field>
            <button type="button" onClick={saveBean} disabled={!bean.name.trim()} style={{ ...btnPrimary, opacity: bean.name.trim() ? 1 : 0.4 }}>Save & Start Logging</button>
          </div>
        )}

        {/* Bean List */}
        {view === "home" && (
          <div>
            {beans.length === 0 ? (
              <div style={{ textAlign: "center", padding: 40, color: textDim }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🫘</div>
                <p>No beans added yet</p>
                <button type="button" onClick={() => setView("addBean")} style={btnOutline}>Add Your First Beans</button>
              </div>
            ) : beans.map(b => (
              <div key={b.id} style={{
                background: activeBean === b.id ? `linear-gradient(135deg, ${card}, #2a1f0f)` : card,
                borderRadius: 12, padding: 16, marginBottom: 10, border: `1px solid ${activeBean === b.id ? accent : border}`,
                cursor: "pointer", transition: "all 0.2s"
              }} onClick={() => { setActiveBean(b.id); setView("log"); }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 600, color: textBright }}>{b.name}</div>
                    <div style={{ fontSize: 13, color: textDim, marginTop: 2 }}>{b.roaster}{b.country ? ` · ${b.country}` : ""}</div>
                    <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                      <span style={{ fontSize: 11, padding: "3px 8px", background: card2, borderRadius: 10, color: textDim }}>{b.roastLevel}</span>
                      <span style={{ fontSize: 11, padding: "3px 8px", background: card2, borderRadius: 10, color: textDim }}>{b.shots.length} shot{b.shots.length !== 1 ? "s" : ""}</span>
                      {b.shots.length > 0 && <span style={{ fontSize: 11, padding: "3px 8px", background: card2, borderRadius: 10, color: accent }}>Avg: {(b.shots.reduce((a, s) => a + s.score, 0) / b.shots.length).toFixed(1)}/10</span>}
                    </div>
                  </div>
                  <button type="button" onClick={e => { e.stopPropagation(); deleteBean(b.id); }} style={{
                    background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 18, padding: 4
                  }}>×</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Log Shot */}
        {view === "log" && activeBeanData && (
          <div>
            <div style={{ background: `linear-gradient(135deg, #2a1f0f, ${card})`, borderRadius: 12, padding: 16, marginBottom: 16, border: `1px solid ${accent}44` }}>
              <div style={{ fontSize: 12, color: accent, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>Now Dialing In</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: textBright, marginTop: 4 }}>{activeBeanData.name}</div>
              <div style={{ fontSize: 13, color: textDim }}>{activeBeanData.roaster} · {activeBeanData.roastLevel} · {activeBeanData.country}</div>
            </div>

            <div style={{ background: card, borderRadius: 14, padding: 24, border: `1px solid ${border}`, marginBottom: 16 }}>
              <h2 style={{ fontSize: 18, fontWeight: 600, color: textBright, margin: "0 0 20px" }}>Log a Shot</h2>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field id="shot-grinder" label="Grinder">
                  <select id="shot-grinder" style={selectStyle} value={shot.grinder} onChange={e => updateShot("grinder", e.target.value)}>
                    {GRINDERS.map(g => <option key={g}>{g}</option>)}
                  </select>
                </Field>
                <Field id="shot-method" label="Method">
                  <select id="shot-method" style={selectStyle} value={shot.method} onChange={e => updateShot("method", e.target.value)}>
                    {METHODS.map(m => <option key={m}>{m}</option>)}
                  </select>
                </Field>
              </div>

              {shot.method === "Espresso" && (
                <Field id="shot-machine" label="Espresso Machine">
                  <select id="shot-machine" style={selectStyle} value={shot.machine} onChange={e => updateShot("machine", e.target.value)}>
                    {MACHINES.map(m => <option key={m}>{m}</option>)}
                  </select>
                </Field>
              )}

              <Field id="shot-grind" label="Grind Size Setting">
                <input id="shot-grind" style={inputStyle} type="text" value={shot.grindSize} onChange={e => updateShot("grindSize", e.target.value)} placeholder="e.g. 2.5 or 15 clicks" />
              </Field>

              <div style={{ display: "grid", gridTemplateColumns: shot.method === "Espresso" ? "1fr 1fr 1fr" : "1fr", gap: 12 }}>
                <Field id="shot-dose" label="Dose (g)">
                  <input id="shot-dose" style={inputStyle} type="number" step="0.1" value={shot.doseWeight} onChange={e => updateShot("doseWeight", e.target.value)} placeholder="18" />
                </Field>
                {shot.method === "Espresso" && <>
                  <Field id="shot-time" label="Shot Time (s)">
                    <input id="shot-time" style={inputStyle} type="number" value={shot.shotTime} onChange={e => updateShot("shotTime", e.target.value)} placeholder="28" />
                  </Field>
                  <Field id="shot-yield" label="Yield (g)">
                    <input id="shot-yield" style={inputStyle} type="number" step="0.1" value={shot.shotWeight} onChange={e => updateShot("shotWeight", e.target.value)} placeholder="36" />
                  </Field>
                </>}
              </div>

              {shot.method === "Espresso" && ratio && (
                <div style={{ background: card2, borderRadius: 8, padding: 12, marginBottom: 16, textAlign: "center" }}>
                  <span style={{ color: textDim, fontSize: 12 }}>Brew Ratio</span>
                  <div style={{ color: accent, fontSize: 22, fontWeight: 700 }}>1 : {ratio}</div>
                </div>
              )}

              <Field id="shot-score" label={"Score: " + shot.score + "/10"}>
                <StarRating value={shot.score} onChange={v => updateShot("score", v)} />
              </Field>

              <Field id="shot-notes" label="Tasting Notes / Suggestions">
                <textarea id="shot-notes" style={{ ...inputStyle, minHeight: 80, resize: "vertical" }} value={shot.notes} onChange={e => updateShot("notes", e.target.value)} placeholder="Flavor notes, what to adjust next time…" />
              </Field>

              <button type="button" onClick={logShot} style={btnPrimary}>Log Shot</button>
            </div>

            {activeBeanData.shots.length > 0 && (
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: textBright, marginBottom: 10 }}>Shot History — {activeBeanData.name}</h3>
                {activeBeanData.shots.map(s => (
                  <ShotCard key={s.id} s={s} beanId={activeBeanData.id} expanded={expandedShot === s.id}
                    onToggle={() => setExpandedShot(expandedShot === s.id ? null : s.id)}
                    onDelete={() => { deleteShot(activeBeanData.id, s.id); setExpandedShot(null); }} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Full History */}
        {view === "history" && (
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 600, color: textBright, marginBottom: 16 }}>All Shot History</h2>
            {(() => {
              const all = beans.flatMap(b => b.shots.map(s => ({ ...s, beanId: b.id, beanName: b.name }))).sort((a, b) => b.id - a.id);
              return all.length === 0
                ? <div style={{ textAlign: "center", padding: 40, color: textDim }}>No shots logged yet.</div>
                : all.map(s => (
                  <ShotCard key={s.id} s={s} beanId={s.beanId} beanName={s.beanName}
                    expanded={expandedShot === s.id}
                    onToggle={() => setExpandedShot(expandedShot === s.id ? null : s.id)}
                    onDelete={() => { deleteShot(s.beanId, s.id); setExpandedShot(null); }} />
                ));
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
