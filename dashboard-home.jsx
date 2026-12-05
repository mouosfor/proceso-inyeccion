// ═══════════════════════════════════════════════════════════════
// DASHBOARD HOME — Página principal rediseñada
// Diseño moderno con glassmorphism, animaciones y micro-interacciones
// ═══════════════════════════════════════════════════════════════

const { fmt, fmtPct } = window;

// ─── Animación de contadores ───
function useCountUp(target, duration = 2000, prefix = "", suffix = "") {
  const [value, setValue] = React.useState(0);
  const ref = React.useRef(null);
  const hasAnimated = React.useRef(false);

  React.useEffect(() => {
    if (hasAnimated.current) return;
    hasAnimated.current = true;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setValue(target);
        clearInterval(timer);
      } else {
        setValue(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);

  const display = target >= 1000
    ? (value / 1000).toFixed(target >= 10000 ? 0 : 1) + (target >= 10000 ? "K" : "K")
    : value.toString();

  return { display, prefix, suffix };
}

// ─── Estadísticas animadas ───
function StatCard({ icon, label, value, color, sublabel }) {
  const counter = useCountUp(value, 2000);
  const [hovered, setHovered] = React.useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered
          ? `linear-gradient(135deg, ${color}22, ${color}44)`
          : `linear-gradient(135deg, ${color}15, ${color}08)`,
        borderRadius: 16,
        padding: "22px 20px",
        border: `1px solid ${color}30`,
        transition: "all .4s cubic-bezier(.2,.8,.2,1)",
        transform: hovered ? "translateY(-4px) scale(1.02)" : "translateY(0)",
        boxShadow: hovered
          ? `0 20px 40px -12px ${color}40`
          : "0 4px 12px -4px rgba(0,0,0,0.04)",
        cursor: "default",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Glow effect on hover */}
      <div style={{
        position: "absolute",
        top: "-50%", right: "-50%",
        width: "200%", height: "200%",
        background: `radial-gradient(circle at 80% 20%, ${color}15, transparent 60%)`,
        opacity: hovered ? 1 : 0,
        transition: "opacity .5s ease",
        pointerEvents: "none",
      }} />

      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", position: "relative", zIndex: 1 }}>
        <div>
          <div style={{
            fontSize: 28, fontWeight: 800,
            fontFamily: "JetBrains Mono, monospace",
            color,
            lineHeight: 1,
            letterSpacing: -1,
          }}>
            {counter.display}
          </div>
          <div style={{ fontSize: 11, color: "#64748b", marginTop: 4, fontWeight: 500 }}>
            {sublabel || ""}
          </div>
        </div>
        <div style={{
          fontSize: 32, opacity: 0.7,
          filter: hovered ? "grayscale(0) brightness(1.2)" : "grayscale(0.3)",
          transition: "all .3s ease",
        }}>
          {icon}
        </div>
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, color: "#334155", marginTop: 10, position: "relative", zIndex: 1 }}>
        {label}
      </div>
    </div>
  );
}

// ─── Tarjetas de acción ───
function ActionCard({ icon, title, desc, gradient, onClick, badge }) {
  const [h, setH] = React.useState(false);
  const [mousePos, setMousePos] = React.useState({ x: 0, y: 0 });

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }}
      style={{
        borderRadius: 20,
        padding: "28px 24px",
        background: h
          ? `linear-gradient(135deg, #fff, ${gradient.end}08)`
          : "#fff",
        border: h ? `1.5px solid ${gradient.start}40` : "1px solid #eef2f6",
        cursor: "pointer",
        transition: "all .35s cubic-bezier(.2,.8,.2,1)",
        transform: h ? "translateY(-6px)" : "translateY(0)",
        boxShadow: h
          ? `0 25px 50px -12px ${gradient.start}30`
          : "0 4px 12px -4px rgba(0,0,0,0.03)",
        position: "relative",
        overflow: "hidden",
        userSelect: "none",
      }}
    >
      {/* Mouse follower glow */}
      <div style={{
        position: "absolute",
        left: mousePos.x - 150,
        top: mousePos.y - 150,
        width: 300, height: 300,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${gradient.start}10, transparent 60%)`,
        opacity: h ? 1 : 0,
        transition: "opacity .3s ease",
        pointerEvents: "none",
      }} />

      <div style={{ position: "relative", zIndex: 1 }}>
        <div style={{
          width: 48, height: 48, borderRadius: 14,
          background: `linear-gradient(135deg, ${gradient.start}, ${gradient.end})`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 24,
          boxShadow: `0 8px 20px -6px ${gradient.start}50`,
          marginBottom: 16,
        }}>
          {icon}
        </div>

        {badge && (
          <span style={{
            display: "inline-block", padding: "3px 10px",
            background: `${gradient.start}12`,
            color: gradient.start,
            borderRadius: 999, fontSize: 10, fontWeight: 700,
            letterSpacing: 0.5, marginBottom: 8,
          }}>
            {badge}
          </span>
        )}

        <h3 style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", margin: 0, lineHeight: 1.3 }}>
          {title}
        </h3>
        <p style={{ fontSize: 12, color: "#64748b", marginTop: 6, lineHeight: 1.5 }}>
          {desc}
        </p>

        <div style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          marginTop: 14, fontSize: 11, fontWeight: 700,
          color: gradient.start, letterSpacing: 0.5,
          transition: "gap .25s ease",
        }}>
          {h ? "→" : "›"}
        </div>
      </div>
    </div>
  );
}

// ─── DashboardHome ───
function DashboardHome({ onGoToMaquina, onGoToPlano }) {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => { setMounted(true); }, []);

  const numMaquinas = window.INYECTORAS.length;
  const numMateriales = window.MATERIALES.length;
  const numUbicaciones = window.UBICACIONES.length;
  const num2K = window.INYECTORAS.filter(m => m.dosKa === "SI").length;

  return (
    <div style={{
      fontFamily: "Inter, sans-serif",
      opacity: mounted ? 1 : 0,
      transform: mounted ? "translateY(0)" : "translateY(20px)",
      transition: "all .6s cubic-bezier(.2,.8,.2,1)",
    }}>
      <style>{`
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px -4px rgba(99,102,241,0.3); }
          50% { box-shadow: 0 0 40px -4px rgba(99,102,241,0.6); }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: slide-up 0.5s ease forwards;
          opacity: 0;
        }
      `}</style>

      {/* ─── STATS ROW ─── */}
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12,
        margin: "24px 28px 20px",
      }}>
        <StatCard icon="🏭" label="Máquinas disponibles" value={numMaquinas} color="#6366f1" sublabel="en 4 plantas" />
        <StatCard icon="🧪" label="Materiales compatibles" value={numMateriales} color="#059669" sublabel="con propiedades" />
        <StatCard icon="🌍" label="Ubicaciones" value={numUbicaciones} color="#d97706" sublabel="Barcelona, Igorre, México, Alicante" />
        <StatCard icon="🔧" label="Máquinas 2K" value={num2K} color="#0891b2" sublabel="bi-material" />
      </div>

      {/* ─── MAIN GRID ─── */}
      <div style={{
        display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14,
        margin: "0 28px 28px",
      }}>
        {/* Action Cards */}
        <ActionCard
          icon="⚙️"
          title="Selector de Máquina"
          desc="Introduce los datos de tu pieza y encuentra la máquina ideal con nuestro sistema de puntuación inteligente."
          gradient={{ start: "#6366f1", end: "#4f46e5" }}
          badge="Recomendado"
          onClick={onGoToMaquina}
        />
        <ActionCard
          icon="📐"
          title="Lectura de Plano con IA"
          desc="Sube un PDF o imagen de tu plano técnico y la IA extraerá automáticamente las dimensiones y el material."
          gradient={{ start: "#059669", end: "#10b981" }}
          badge="Nuevo"
          onClick={onGoToPlano}
        />
        <ActionCard
          icon="🧊"
          title="Análisis CAD 3D"
          desc="Sube archivos STL, STEP o IGES y calcula volumen y dimensiones reales directamente desde la geometría 3D."
          gradient={{ start: "#ea580c", end: "#f97316" }}
          badge="Avanzado"
          onClick={onGoToPlano}
        />
      </div>

      {/* ─── BOTTOM ROW: Info ─── */}
      <div style={{
        display: "grid", gridTemplateColumns: "1fr", gap: 14,
        margin: "0 28px 28px",
      }}>
        {/* Info card */}
        <div style={{
          background: "linear-gradient(135deg, #f0fdf4, #fff)",
          borderRadius: 20,
          border: "1px solid #bbf7d0",
          padding: "24px 28px",
          display: "flex", flexDirection: "column", justifyContent: "center",
          position: "relative",
          overflow: "hidden",
        }}>
          <div style={{
            position: "absolute", top: -30, right: -30,
            width: 120, height: 120,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(16,185,129,0.12), transparent)",
          }} />
          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#059669", letterSpacing: 1, textTransform: "uppercase" }}>
              📊 Datos del sistema
            </div>
            <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "Marcas disponibles", value: [...new Set(window.INYECTORAS.map(m => m.marca))].length, detail: [...new Set(window.INYECTORAS.map(m => m.marca))].join(", ") },
                { label: "Tonelaje máximo", value: Math.max(...window.INYECTORAS.map(m => m.tonelaje)), detail: "toneladas" },
                { label: "Diámetro husillo máx", value: Math.max(...window.INYECTORAS.map(m => m.diametroHusillo)), detail: "mm" },
              ].map((item, i) => (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "8px 0",
                  borderBottom: i < 2 ? "1px solid #dcfce7" : "none",
                }}>
                  <span style={{ fontSize: 12, color: "#475569" }}>{item.label}</span>
                  <div style={{ textAlign: "right" }}>
                    <span style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", fontFamily: "JetBrains Mono, monospace" }}>{item.value}</span>
                    <span style={{ fontSize: 10, color: "#94a3b8", marginLeft: 4 }}>{item.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

window.DashboardHome = DashboardHome;
DashboardHome.displayName = "DashboardHome";