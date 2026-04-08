import { useState, useEffect } from "react";

const TASKS = [
  { id: 1, title: "Market expansion analysis", tag: "Deep Work", mins: 45, reason: "Report due today — blocks Alex" },
  { id: 2, title: "Reply Jordan re: sprint handoff", tag: "Comms", mins: 10, reason: "Unblocks 2 decisions" },
  { id: 3, title: "H2 planning doc prep", tag: "Strategy", mins: 30, reason: "Leadership sync tomorrow" },
  { id: 4, title: "Clear message backlog", tag: "Admin", mins: 20, reason: "31 unread, deferrable" },
];

const TAG = {
  "Deep Work": { bg: "#0D2B00", text: "#C6FF00", border: "#1A4A00" },
  "Comms":     { bg: "#001A2B", text: "#00C6FF", border: "#003A55" },
  "Strategy":  { bg: "#1A0A00", text: "#FF9500", border: "#3A2000" },
  "Admin":     { bg: "#1A001A", text: "#CC88FF", border: "#3A003A" },
};

export default function App() {
  const [screen, setScreen]           = useState("home");
  const [energy, setEnergy]           = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isolation, setIsolation]     = useState("deep");
  const [sessionMins, setSessionMins] = useState(25);
  const [timeLeft, setTimeLeft]       = useState(25 * 60);
  const [running, setRunning]         = useState(false);
  const [blocked, setBlocked]         = useState(3);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(id); setRunning(false); setScreen("complete"); return 0; }
        return t - 1;
      });
      if (Math.random() > 0.82) setBlocked(b => b + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const startSession = () => {
    setTimeLeft(sessionMins * 60);
    setBlocked(3);
    setRunning(true);
    setScreen("active");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #030308; font-family: 'Sora', sans-serif; }
        button { font-family: 'Sora', sans-serif; }
        ::-webkit-scrollbar { display: none; }
        .screen { opacity: 0; animation: fadeIn 0.3s ease forwards; }
        @keyframes fadeIn { to { opacity: 1; } }
        .task-card:hover { transform: translateY(-1px); }
        .cta:active { transform: scale(0.98); }
      `}</style>

      <div style={{
        minHeight: "100vh", background: "#030308",
        display: "flex", justifyContent: "center", alignItems: "center", padding: 20,
      }}>
        {/* Phone frame */}
        <div style={{
          width: 390, minHeight: 780, maxHeight: 844,
          background: "#0C0C14", borderRadius: 44,
          overflow: "hidden", position: "relative",
          border: "1.5px solid #1A1A28",
          boxShadow: "0 0 100px rgba(198,255,0,0.07), 0 40px 80px rgba(0,0,0,0.7)",
          display: "flex", flexDirection: "column",
        }}>
          {screen === "home"     && <HomeScreen energy={energy} setEnergy={setEnergy} setScreen={setScreen} />}
          {screen === "queue"    && <QueueScreen tasks={TASKS} energy={energy} selectedTask={selectedTask} setSelectedTask={setSelectedTask} setScreen={setScreen} />}
          {screen === "setup"    && <SetupScreen task={selectedTask} isolation={isolation} setIsolation={setIsolation} sessionMins={sessionMins} setSessionMins={setSessionMins} startSession={startSession} setScreen={setScreen} />}
          {screen === "active"   && <ActiveScreen task={selectedTask} timeLeft={timeLeft} totalTime={sessionMins * 60} blocked={blocked} running={running} setRunning={setRunning} setScreen={setScreen} isolation={isolation} />}
          {screen === "complete" && <CompleteScreen task={selectedTask} blocked={blocked} sessionMins={sessionMins} setScreen={setScreen} setEnergy={setEnergy} setSelectedTask={setSelectedTask} />}
        </div>
      </div>
    </>
  );
}

/* ─── SCREEN 1: HOME ─── */
function HomeScreen({ energy, setEnergy, setScreen }) {
  const h = new Date().getHours();
  const greet = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  const levels = [
    { id: "high", emoji: "⚡", label: "Sharp",  sub: "Deep work ready" },
    { id: "med",  emoji: "🔥", label: "Steady", sub: "Can push through" },
    { id: "low",  emoji: "🌫", label: "Drained",sub: "Light tasks only" },
  ];

  return (
    <div className="screen" style={{ flex: 1, overflowY: "auto", padding: "56px 28px 36px" }}>
      {/* Status bar */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 44, color: "#3A3A55", fontSize: 12, fontFamily: "Space Mono" }}>
        <span>{new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
        <span>●●●</span>
      </div>

      {/* Brand */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontFamily: "Space Mono", color: "#C6FF00", fontSize: 10, letterSpacing: 5, marginBottom: 10 }}>FLOW</div>
        <div style={{ fontSize: 30, fontWeight: 800, color: "#F0F0F5", lineHeight: 1.15 }}>{greet},<br/>Morgan.</div>
        <div style={{ marginTop: 10, color: "#4A4A65", fontSize: 13 }}>4 tasks queued · 2 meetings today</div>
      </div>

      {/* Stat bar */}
      <div style={{ background: "#13131E", border: "1px solid #1A1A28", borderRadius: 20, padding: "18px 22px", marginBottom: 32 }}>
        <div style={{ fontSize: 10, color: "#4A4A65", letterSpacing: 2, fontFamily: "Space Mono", marginBottom: 14 }}>TODAY SO FAR</div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {[["23","Interruptions"], ["1.2h","Deep focus"], ["8","Context switches"]].map(([v, l]) => (
            <div key={l} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#F0F0F5", fontFamily: "Space Mono" }}>{v}</div>
              <div style={{ fontSize: 10, color: "#4A4A65", marginTop: 3 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Energy picker */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 10, color: "#4A4A65", letterSpacing: 2, fontFamily: "Space Mono", marginBottom: 14 }}>ENERGY CHECK</div>
        <div style={{ display: "flex", gap: 10 }}>
          {levels.map(lv => (
            <button key={lv.id} className="cta" onClick={() => setEnergy(lv.id)} style={{
              flex: 1, padding: "16px 8px", borderRadius: 18,
              background: energy === lv.id ? "#C6FF00" : "#13131E",
              border: `1px solid ${energy === lv.id ? "#C6FF00" : "#1A1A28"}`,
              cursor: "pointer", transition: "all 0.18s",
            }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{lv.emoji}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: energy === lv.id ? "#05050A" : "#F0F0F5" }}>{lv.label}</div>
              <div style={{ fontSize: 10, color: energy === lv.id ? "#2A3A00" : "#4A4A65", marginTop: 2 }}>{lv.sub}</div>
            </button>
          ))}
        </div>
      </div>

      <button className="cta" onClick={() => energy && setScreen("queue")} style={{
        width: "100%", padding: 18, borderRadius: 20,
        background: energy ? "#C6FF00" : "#17171F",
        border: "none", cursor: energy ? "pointer" : "default",
        fontSize: 15, fontWeight: 700,
        color: energy ? "#05050A" : "#3A3A55",
        transition: "all 0.2s",
      }}>
        {energy ? "See your queue →" : "Set energy to continue"}
      </button>
    </div>
  );
}

/* ─── SCREEN 2: QUEUE ─── */
function QueueScreen({ tasks, energy, selectedTask, setSelectedTask, setScreen }) {
  const sorted = energy === "low"
    ? [...tasks].sort((a, b) => a.mins - b.mins)
    : tasks;

  return (
    <div className="screen" style={{ flex: 1, overflowY: "auto", padding: "56px 28px 36px" }}>
      <button onClick={() => setScreen("home")} style={{ background: "none", border: "none", color: "#4A4A65", fontSize: 13, cursor: "pointer", marginBottom: 24, padding: 0 }}>← Back</button>

      <div style={{ marginBottom: 26 }}>
        <div style={{ fontFamily: "Space Mono", color: "#C6FF00", fontSize: 10, letterSpacing: 5, marginBottom: 10 }}>SMART QUEUE</div>
        <div style={{ fontSize: 22, fontWeight: 800, color: "#F0F0F5", lineHeight: 1.2 }}>AI ranked your tasks<br/>for your energy.</div>
      </div>

      {energy === "low" && (
        <div style={{ background: "#1A0A00", border: "1px solid #3A2200", borderRadius: 14, padding: "12px 16px", marginBottom: 18, fontSize: 12, color: "#FF9500" }}>
          ⚡ Low energy — sorted by effort, not deadline.
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
        {sorted.map((task, i) => {
          const tc = TAG[task.tag] || {};
          const sel = selectedTask?.id === task.id;
          return (
            <button key={task.id} className="task-card" onClick={() => setSelectedTask(sel ? null : task)} style={{
              background: sel ? "#131F00" : "#13131E",
              border: `1px solid ${sel ? "#C6FF00" : "#1A1A28"}`,
              borderRadius: 20, padding: "18px 20px", cursor: "pointer", textAlign: "left",
              transition: "all 0.18s",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: "50%",
                    background: sel ? "#C6FF00" : "#1A1A28",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 11, fontWeight: 700, color: sel ? "#05050A" : "#4A4A65",
                    fontFamily: "Space Mono", flexShrink: 0,
                  }}>{i + 1}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#F0F0F5", lineHeight: 1.3 }}>{task.title}</div>
                </div>
                <div style={{
                  fontSize: 9, padding: "4px 9px", borderRadius: 8, marginLeft: 8,
                  background: tc.bg, color: tc.text, border: `1px solid ${tc.border}`,
                  whiteSpace: "nowrap", fontFamily: "Space Mono", flexShrink: 0,
                }}>{task.tag}</div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", paddingLeft: 36 }}>
                <div style={{ fontSize: 12, color: "#4A4A65" }}>{task.reason}</div>
                <div style={{ fontSize: 12, color: "#4A4A65", whiteSpace: "nowrap", marginLeft: 10, fontFamily: "Space Mono" }}>{task.mins}m</div>
              </div>
            </button>
          );
        })}
      </div>

      <button className="cta" onClick={() => selectedTask && setScreen("setup")} style={{
        width: "100%", padding: 18, borderRadius: 20,
        background: selectedTask ? "#C6FF00" : "#17171F",
        border: "none", cursor: selectedTask ? "pointer" : "default",
        fontSize: 15, fontWeight: 700,
        color: selectedTask ? "#05050A" : "#3A3A55",
        transition: "all 0.2s",
      }}>
        {selectedTask ? `Focus: ${selectedTask.title.split(" ").slice(0, 3).join(" ")}… →` : "Select a task"}
      </button>
    </div>
  );
}

/* ─── SCREEN 3: SETUP ─── */
function SetupScreen({ task, isolation, setIsolation, sessionMins, setSessionMins, startSession, setScreen }) {
  const isolOpts = [
    { id: "soft",  icon: "🌙", label: "Soft",  desc: "Dim notifications" },
    { id: "deep",  icon: "🔒", label: "Deep",  desc: "Block all except calendar" },
    { id: "total", icon: "⚫", label: "Total", desc: "Full blackout mode" },
  ];
  const durations = [15, 25, 45, 60];

  return (
    <div className="screen" style={{ flex: 1, overflowY: "auto", padding: "56px 28px 36px" }}>
      <button onClick={() => setScreen("queue")} style={{ background: "none", border: "none", color: "#4A4A65", fontSize: 13, cursor: "pointer", marginBottom: 24, padding: 0 }}>← Back</button>

      <div style={{ marginBottom: 30 }}>
        <div style={{ fontFamily: "Space Mono", color: "#C6FF00", fontSize: 10, letterSpacing: 5, marginBottom: 10 }}>SESSION SETUP</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: "#F0F0F5", lineHeight: 1.3 }}>"{task?.title}"</div>
      </div>

      {/* Duration */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 10, color: "#4A4A65", letterSpacing: 2, fontFamily: "Space Mono", marginBottom: 14 }}>DURATION</div>
        <div style={{ display: "flex", gap: 10 }}>
          {durations.map(d => (
            <button key={d} onClick={() => setSessionMins(d)} style={{
              flex: 1, padding: "14px 6px", borderRadius: 16,
              background: sessionMins === d ? "#131F00" : "#13131E",
              border: `1px solid ${sessionMins === d ? "#C6FF00" : "#1A1A28"}`,
              cursor: "pointer", fontFamily: "Space Mono",
              fontSize: 15, fontWeight: 700, color: sessionMins === d ? "#C6FF00" : "#4A4A65",
              transition: "all 0.18s",
            }}>
              {d}<span style={{ fontSize: 9, fontWeight: 400 }}>m</span>
            </button>
          ))}
        </div>
      </div>

      {/* Isolation */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontSize: 10, color: "#4A4A65", letterSpacing: 2, fontFamily: "Space Mono", marginBottom: 14 }}>ISOLATION MODE</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {isolOpts.map(opt => (
            <button key={opt.id} onClick={() => setIsolation(opt.id)} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "16px 20px", borderRadius: 18,
              background: isolation === opt.id ? "#131F00" : "#13131E",
              border: `1px solid ${isolation === opt.id ? "#C6FF00" : "#1A1A28"}`,
              cursor: "pointer", transition: "all 0.18s",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ fontSize: 20 }}>{opt.icon}</span>
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: isolation === opt.id ? "#C6FF00" : "#F0F0F5" }}>{opt.label}</div>
                  <div style={{ fontSize: 12, color: "#4A4A65" }}>{opt.desc}</div>
                </div>
              </div>
              <div style={{
                width: 18, height: 18, borderRadius: "50%",
                background: isolation === opt.id ? "#C6FF00" : "transparent",
                border: `2px solid ${isolation === opt.id ? "#C6FF00" : "#3A3A55"}`,
                transition: "all 0.18s",
              }} />
            </button>
          ))}
        </div>
      </div>

      <button className="cta" onClick={startSession} style={{
        width: "100%", padding: 20, borderRadius: 20,
        background: "#C6FF00", border: "none", cursor: "pointer",
        fontSize: 16, fontWeight: 800, color: "#05050A",
        letterSpacing: "-0.3px",
      }}>
        Lock in — {sessionMins} min
      </button>
    </div>
  );
}

/* ─── SCREEN 4: ACTIVE SESSION ─── */
function ActiveScreen({ task, timeLeft, totalTime, blocked, running, setRunning, setScreen, isolation }) {
  const progress = 1 - timeLeft / totalTime;
  const R = 108;
  const circ = 2 * Math.PI * R;
  const offset = circ * (1 - progress);
  const mm = Math.floor(timeLeft / 60).toString().padStart(2, "0");
  const ss = (timeLeft % 60).toString().padStart(2, "0");

  return (
    <div className="screen" style={{ flex: 1, display: "flex", flexDirection: "column", padding: "56px 28px 40px", alignItems: "center" }}>
      <div style={{ fontFamily: "Space Mono", color: "#C6FF00", fontSize: 10, letterSpacing: 5, marginBottom: 10 }}>FOCUS ACTIVE</div>
      <div style={{ fontSize: 13, color: "#4A4A65", marginBottom: 36, textAlign: "center", maxWidth: 260 }}>"{task?.title}"</div>

      {/* Ring timer */}
      <div style={{ position: "relative", width: 256, height: 256, marginBottom: 36 }}>
        <svg width="256" height="256" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="128" cy="128" r={R} fill="none" stroke="#1A1A28" strokeWidth="7" />
          <circle cx="128" cy="128" r={R} fill="none" stroke="#C6FF00" strokeWidth="7"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s linear" }} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: "Space Mono", fontSize: 48, fontWeight: 700, color: "#F0F0F5", letterSpacing: -2, lineHeight: 1 }}>
            {mm}:{ss}
          </div>
          <div style={{ fontSize: 11, color: "#4A4A65", marginTop: 6 }}>remaining</div>
          <div style={{ marginTop: 14, fontSize: 13, color: "#C6FF00", fontWeight: 600 }}>
            {blocked} blocked 🔒
          </div>
        </div>
      </div>

      {/* Stats strip */}
      <div style={{ background: "#13131E", border: "1px solid #1A1A28", borderRadius: 20, padding: "16px 24px", width: "100%", marginBottom: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {[
            [blocked.toString(), "blocked"],
            [`${Math.round(progress * 100)}%`, "done"],
            [isolation === "total" ? "⚫" : "🔒", "isolation"],
          ].map(([v, l], idx) => (
            <div key={l} style={{ textAlign: "center", flex: 1, borderRight: idx < 2 ? "1px solid #1A1A28" : "none" }}>
              <div style={{ fontFamily: "Space Mono", fontSize: 22, fontWeight: 700, color: idx === 0 ? "#C6FF00" : "#F0F0F5" }}>{v}</div>
              <div style={{ fontSize: 10, color: "#4A4A65", marginTop: 3 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, width: "100%" }}>
        <button onClick={() => setRunning(!running)} style={{
          flex: 1, padding: 16, borderRadius: 16, border: "1px solid #1A1A28",
          background: "#13131E", cursor: "pointer", fontSize: 14, fontWeight: 600, color: "#F0F0F5",
          transition: "all 0.18s",
        }}>
          {running ? "⏸ Pause" : "▶ Resume"}
        </button>
        <button onClick={() => { setRunning(false); setScreen("complete"); }} style={{
          padding: "16px 18px", borderRadius: 16, border: "1px solid #3A2200",
          background: "#1A0A00", cursor: "pointer", fontSize: 14, fontWeight: 600, color: "#FF9500",
        }}>
          Done
        </button>
      </div>
    </div>
  );
}

/* ─── SCREEN 5: COMPLETE ─── */
function CompleteScreen({ task, blocked, sessionMins, setScreen, setEnergy, setSelectedTask }) {
  const pts = blocked * 5 + sessionMins * 2;
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    setTimeout(() => setPulse(true), 200);
  }, []);

  return (
    <div className="screen" style={{ flex: 1, display: "flex", flexDirection: "column", padding: "56px 28px 40px", alignItems: "center", justifyContent: "space-between" }}>

      <div style={{ textAlign: "center" }}>
        <div style={{
          fontSize: 72, marginBottom: 20, lineHeight: 1,
          transform: pulse ? "scale(1)" : "scale(0.5)",
          transition: "transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}>⚡</div>
        <div style={{ fontFamily: "Space Mono", color: "#C6FF00", fontSize: 10, letterSpacing: 5, marginBottom: 14 }}>SESSION COMPLETE</div>
        <div style={{ fontSize: 28, fontWeight: 800, color: "#F0F0F5", lineHeight: 1.2 }}>You stayed<br/>in the zone.</div>
      </div>

      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
        {[
          { label: "Task", value: task?.title?.split(" ").slice(0, 4).join(" ") + "…", hi: false },
          { label: "Distractions blocked", value: `${blocked}`, hi: true },
          { label: "Focus time", value: `${sessionMins} min`, hi: false },
          { label: "Flow points earned", value: `+${pts} pts`, hi: true },
        ].map(({ label, value, hi }) => (
          <div key={label} style={{
            background: hi ? "#131F00" : "#13131E",
            border: `1px solid ${hi ? "#2A4500" : "#1A1A28"}`,
            borderRadius: 16, padding: "16px 20px",
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <div style={{ fontSize: 13, color: "#4A4A65" }}>{label}</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: hi ? "#C6FF00" : "#F0F0F5", fontFamily: hi ? "Space Mono" : "Sora" }}>{value}</div>
          </div>
        ))}
      </div>

      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
        <button className="cta" onClick={() => setScreen("queue")} style={{
          width: "100%", padding: 18, borderRadius: 20,
          background: "#C6FF00", border: "none", cursor: "pointer",
          fontSize: 15, fontWeight: 700, color: "#05050A",
        }}>
          Next task →
        </button>
        <button className="cta" onClick={() => { setScreen("home"); setEnergy(null); setSelectedTask(null); }} style={{
          width: "100%", padding: 16, borderRadius: 20,
          background: "transparent", border: "1px solid #1A1A28", cursor: "pointer",
          fontSize: 14, color: "#4A4A65",
        }}>
          Take a break
        </button>
      </div>
    </div>
  );
}


