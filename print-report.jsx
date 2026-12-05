// ═══════════════════════════════════════════════════════════════
// PRINT REPORT — Plantilla PDF profesional · ES / EN
// ═══════════════════════════════════════════════════════════════

const { fmt, fmtPct } = window;

const C = {
  ok:    "#0d7a3a",
  warn:  "#d49100",
  high:  "#c92a2a",
  low:   "#5560d4",
  neutral: "#adb5bd",
};
const CBg = {
  ok:    "#e7f6ec",
  warn:  "#fff5e0",
  high:  "#fde8e8",
  low:   "#eef0fb",
  neutral: "#f1f3f5",
};

const TRANS = {
  es: {
    informeTecnico: "Informe técnico",
    procesoInyeccion: "Proceso Inyección",
    cumplimiento: "Cumplimiento de máquina",
    planta: "Planta",
    sala: "Sala",
    tipoInyeccion: "Tipo de inyección",
    tiempoCiclo: "Tiempo de ciclo",
    tipo1K: "1K · Material único",
    tipo2K: "2K · Bi-material",
    seg: "seg",
    datosPieza: "Datos de la pieza",
    comp1: "Componente 1",
    comp2: "Componente 2",
    lblMaterial: "Material:",
    lblPeso: "Peso:",
    lblVolumen: "Volumen:",
    lblPesoIny: "Peso inyectada:",
    pesoTotal: "Peso total inyectado",
    maquinaSeleccionada: "★ Máquina seleccionada",
    tonelaje: "Tonelaje",
    husilloPpal: "Husillo principal",
    husilloSec: "Husillo secundario",
    carreraMax: "carrera máx",
    fCierreComb: "F. cierre / Tonelaje · combinada",
    fCierreNec: "Fuerza de cierre necesaria",
    disponibles: "disponibles",
    utilizacion: "Utilización",
    permanencia: "Permanencia",
    dosisReal: "Dosis real",
    fCierre: "F.cierre",
    analisis: "⚠ Análisis de la máquina",
    porqueTitle: "¿Por qué esta máquina?",
    informeGen: "Informe generado el",
    min: "min",
    util_ok: (p) => `La utilización del husillo es del ${p}%, dentro del rango óptimo (35-80%), lo que garantiza un aprovechamiento eficiente del material.`,
    util_bajo_warn: (p) => `⚠ La utilización del husillo es del ${p}%, por debajo del rango óptimo (35-80%). Se recomienda considerar una máquina con husillo de menor diámetro.`,
    util_bajo_high: (p) => `⚠ La utilización del husillo es del ${p}%, muy por debajo del rango óptimo (35-80%). La pieza es demasiado pequeña para el husillo de esta máquina.`,
    util_alto: (p) => `⚠ La utilización del husillo es del ${p}%, por encima del rango óptimo (35-80%). Existe riesgo de degradación del material por cizalla excesiva.`,
    perm_ok: (p, mx) => `El tiempo de permanencia (${p} min) no supera el máximo recomendado para el material (${mx} min), asegurando la integridad del polímero.`,
    perm_warn: (p, mx) => `⚠ El tiempo de permanencia (${p} min) supera ligeramente el máximo recomendado (${mx} min). Se recomienda monitorizar el proceso.`,
    perm_high: (p, mx) => `✖ El tiempo de permanencia (${p} min) supera significativamente el máximo recomendado (${mx} min). Riesgo de degradación térmica del material.`,
    ld_ok: (v) => `La relación L/D (${v}) está dentro del rango óptimo (1-3), garantizando una correcta plastificación y homogeneidad del fundido.`,
    ld_warn: (v) => `⚠ La relación L/D (${v}) está fuera del rango óptimo (1-3). La plastificación puede verse afectada.`,
    ld_high: (v) => `✖ La relación L/D (${v}) está muy fuera del rango recomendado (1-3). La calidad de plastificación puede ser deficiente.`,
    ton_over: (nec, cap) => `✖ La fuerza de cierre necesaria (${nec} t) supera la capacidad de la máquina (${cap} t). ¡La máquina NO puede cerrar el molde!`,
    ton_warn: (nec, cap, p) => `⚠ La fuerza de cierre necesaria (${nec} t) está muy ajustada (${p}% de ${cap} t). Riesgo de rebabas.`,
    ton_ok: (nec, cap, p) => `La fuerza de cierre necesaria (${nec} t) representa un ${p}% de la capacidad de la máquina (${cap} t), con suficiente margen de seguridad.`,
    ton_low: (nec, cap, p) => `La fuerza de cierre necesaria (${nec} t) solo utiliza un ${p}% de la capacidad de la máquina (${cap} t). La máquina está sobredimensionada.`,
    is2K_text: (d1, d2) => `La máquina dispone de dos husillos independientes (${d1} mm y ${d2} mm), permitiendo el procesamiento simultáneo de dos materiales diferentes en un mismo ciclo.`,
    explicacion_default: "La máquina seleccionada cumple con los requisitos de capacidad, dimensionales y de proceso para la pieza especificada.",
  },
  en: {
    informeTecnico: "Technical report",
    procesoInyeccion: "Injection Process",
    cumplimiento: "Machine compliance",
    planta: "Plant",
    sala: "Room",
    tipoInyeccion: "Injection type",
    tiempoCiclo: "Cycle time",
    tipo1K: "1K · Single material",
    tipo2K: "2K · Bi-material",
    seg: "sec",
    datosPieza: "Part data",
    comp1: "Component 1",
    comp2: "Component 2",
    lblMaterial: "Material:",
    lblPeso: "Weight:",
    lblVolumen: "Volume:",
    lblPesoIny: "Shot weight:",
    pesoTotal: "Total shot weight",
    maquinaSeleccionada: "★ Selected machine",
    tonelaje: "Tonnage",
    husilloPpal: "Main screw",
    husilloSec: "Secondary screw",
    carreraMax: "max stroke",
    fCierreComb: "Clamp force / Tonnage · combined",
    fCierreNec: "Required clamp force",
    disponibles: "available",
    utilizacion: "Utilization",
    permanencia: "Residence",
    dosisReal: "Real shot",
    fCierre: "Clamp",
    analisis: "⚠ Machine analysis",
    porqueTitle: "Why this machine?",
    informeGen: "Report generated on",
    min: "min",
    util_ok: (p) => `Screw utilization is ${p}%, within the optimal range (35-80%), ensuring efficient material use.`,
    util_bajo_warn: (p) => `⚠ Screw utilization is ${p}%, below the optimal range (35-80%). Consider a machine with a smaller screw diameter.`,
    util_bajo_high: (p) => `⚠ Screw utilization is ${p}%, well below the optimal range (35-80%). The part is too small for this machine's screw.`,
    util_alto: (p) => `⚠ Screw utilization is ${p}%, above the optimal range (35-80%). Risk of material degradation due to excessive shear.`,
    perm_ok: (p, mx) => `Residence time (${p} min) does not exceed the recommended maximum for the material (${mx} min), ensuring polymer integrity.`,
    perm_warn: (p, mx) => `⚠ Residence time (${p} min) slightly exceeds the recommended maximum (${mx} min). Process monitoring is advised.`,
    perm_high: (p, mx) => `✖ Residence time (${p} min) significantly exceeds the recommended maximum (${mx} min). Risk of thermal degradation of the material.`,
    ld_ok: (v) => `The L/D ratio (${v}) is within the optimal range (1-3), ensuring correct plasticization and melt homogeneity.`,
    ld_warn: (v) => `⚠ The L/D ratio (${v}) is outside the optimal range (1-3). Plasticization quality may be affected.`,
    ld_high: (v) => `✖ The L/D ratio (${v}) is well outside the recommended range (1-3). Plasticization quality may be poor.`,
    ton_over: (nec, cap) => `✖ The required clamp force (${nec} t) exceeds the machine capacity (${cap} t). The machine CANNOT close the mold!`,
    ton_warn: (nec, cap, p) => `⚠ The required clamp force (${nec} t) is very tight (${p}% of ${cap} t). Risk of flash.`,
    ton_ok: (nec, cap, p) => `The required clamp force (${nec} t) represents ${p}% of the machine capacity (${cap} t), with sufficient safety margin.`,
    ton_low: (nec, cap, p) => `The required clamp force (${nec} t) only uses ${p}% of the machine capacity (${cap} t). The machine is oversized.`,
    is2K_text: (d1, d2) => `The machine has two independent screws (${d1} mm and ${d2} mm), enabling simultaneous processing of two different materials in the same cycle.`,
    explicacion_default: "The selected machine meets the capacity, dimensional and process requirements for the specified part.",
  },
};

function getStatusColor(status) {
  return C[status] || "#0f172a";
}

// ─── SVG: Husillo de inyección ───
function ScrewSVG({ width = 180, height = 50 }) {
  return (
    <svg width={width} height={height} viewBox="0 0 180 50" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="18" width="160" height="14" rx="3" fill="#94a3b8" opacity="0.3" stroke="#64748b" strokeWidth="0.8" />
      {[20,32,44,56,68,80,92,104,116,128,140,152].map((x, i) => (
        <path key={i} d={`M${x},18 L${x+8},10 L${x+12},18`} fill={i < 4 ? "#94a3b8" : i < 8 ? "#64748b" : "#475569"} opacity={0.6 + (i/20)} />
      ))}
      <path d="M168,22 L178,22 L178,28 L168,28 Z" fill="#475569" />
      <path d="M178,21 L180,23 L180,27 L178,29 Z" fill="#334155" />
      <rect x="20" y="23" width="148" height="4" rx="1" fill="#64748b" opacity="0.5" />
      <circle cx="22" cy="14" r="3" fill="#10b981" opacity="0.4" />
      <circle cx="34" cy="12" r="2.5" fill="#10b981" opacity="0.3" />
      <circle cx="46" cy="11" r="2" fill="#10b981" opacity="0.2" />
    </svg>
  );
}

// ─── SVG: Molde ───
function MoldSVG({ width = 140, height = 100 }) {
  return (
    <svg width={width} height={height} viewBox="0 0 140 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="120" height="80" rx="4" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
      <rect x="35" y="25" width="70" height="50" rx="6" fill="#f1f5f9" stroke="#64748b" strokeWidth="1" strokeDasharray="4 3" />
      <path d="M52,35 Q60,30 70,35 L75,50 Q70,60 60,60 L50,50 Z" fill="#6366f140" stroke="#6366f1" strokeWidth="0.8" />
      <path d="M78,40 Q85,35 90,42 L88,52 Q82,56 78,50 Z" fill="#05966940" stroke="#059669" strokeWidth="0.8" />
      {[45, 95].map((x, i) => (
        <circle key={i} cx={x} cy="80" r="2.5" fill="#94a3b8" />
      ))}
      <path d="M70,10 L70,20" stroke="#64748b" strokeWidth="2" />
      <circle cx="70" cy="8" r="3" fill="#64748b" />
      <line x1="15" y1="30" x2="30" y2="30" stroke="#93c5fd" strokeWidth="1.5" opacity="0.6" />
      <line x1="15" y1="50" x2="30" y2="50" stroke="#93c5fd" strokeWidth="1.5" opacity="0.6" />
      <line x1="110" y1="30" x2="125" y2="30" stroke="#93c5fd" strokeWidth="1.5" opacity="0.6" />
      <line x1="110" y1="50" x2="125" y2="50" stroke="#93c5fd" strokeWidth="1.5" opacity="0.6" />
      <text x="70" y="95" textAnchor="middle" fontSize="7" fill="#64748b" fontWeight="600">MOLDE</text>
    </svg>
  );
}

// ─── SVG: Husillo 2K (doble) ───
function Screw2KSVG({ width = 180, height = 80, diamP = "?", diamS = "?" }) {
  return (
    <svg width={width} height={height} viewBox="0 0 180 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="150" height="12" rx="2" fill="#94a3b830" stroke="#64748b" strokeWidth="0.8" />
      {[20,32,44,56,68,80,92,104,116,128,140].map((x, i) => (
        <path key={`p${i}`} d={`M${x},10 L${x+7},4 L${x+11},10`} fill={i < 3 ? "#94a3b8" : i < 6 ? "#64748b" : "#475569"} opacity={0.5 + (i/20)} />
      ))}
      <rect x="20" y="14" width="138" height="4" rx="1" fill="#64748b" opacity="0.4" />
      <text x="90" y="32" textAnchor="middle" fontSize="7" fill="#059669" fontWeight="700">HUSILLO PRINCIPAL · Ø{diamP}mm</text>
      <rect x="10" y="44" width="130" height="10" rx="2" fill="#94a3b830" stroke="#64748b" strokeWidth="0.8" />
      {[20,30,40,50,60,70,80,90,100,110,120].map((x, i) => (
        <path key={`s${i}`} d={`M${x},44 L${x+6},39 L${x+9},44`} fill={i < 3 ? "#94a3b8" : i < 6 ? "#64748b" : "#475569"} opacity={0.5 + (i/20)} />
      ))}
      <rect x="20" y="47" width="118" height="3" rx="1" fill="#64748b" opacity="0.4" />
      <text x="85" y="64" textAnchor="middle" fontSize="7" fill="#059669" fontWeight="700">HUSILLO SECUNDARIO · Ø{diamS}mm</text>
    </svg>
  );
}

// ─── Genera el texto de explicación en el idioma indicado ───
function generateExplanation(top, s, T) {
  const r = top.res;
  const m = top.maquina;
  const is2K = r.mode === "2K";
  const parts = [];
  let hasWarn = false;

  const util = is2K
    ? Math.max(r.resPrincipal?.porcentajeUtilizacion || 0, r.resSecundario?.porcentajeUtilizacion || 0)
    : r.porcentajeUtilizacion || 0;
  const utilPct = (util * 100).toFixed(0);

  if (util >= 0.35 && util <= 0.8) {
    parts.push(T.util_ok(utilPct));
  } else if (util < 0.35) {
    hasWarn = true;
    parts.push(util < 0.2 ? T.util_bajo_high(utilPct) : T.util_bajo_warn(utilPct));
  } else {
    hasWarn = true;
    parts.push(T.util_alto(utilPct));
  }

  const perm = is2K
    ? Math.min(r.resPrincipal?.tiempoPermanencia || Infinity, r.resSecundario?.tiempoPermanencia || Infinity)
    : r.tiempoPermanencia;
  const tMax = is2K
    ? Math.min(r.resPrincipal?.tiempoMaxMaterial || Infinity, r.resSecundario?.tiempoMaxMaterial || Infinity)
    : r.tiempoMaxMaterial;

  if (perm != null && tMax != null) {
    const pStr = fmt(perm, 1);
    if (perm <= tMax) {
      parts.push(T.perm_ok(pStr, tMax));
    } else if (perm <= tMax * 1.2) {
      hasWarn = true;
      parts.push(T.perm_warn(pStr, tMax));
    } else {
      hasWarn = true;
      parts.push(T.perm_high(pStr, tMax));
    }
  }

  const ld = is2K
    ? Math.min(r.resPrincipal?.ratioLD || 0, r.resSecundario?.ratioLD || 0)
    : r.ratioLD;
  if (ld != null) {
    const ldStr = fmt(ld);
    if (ld >= 1 && ld <= 3) {
      parts.push(T.ld_ok(ldStr));
    } else if (ld >= 0.5 && ld <= 4) {
      hasWarn = true;
      parts.push(T.ld_warn(ldStr));
    } else {
      hasWarn = true;
      parts.push(T.ld_high(ldStr));
    }
  }

  const tonRel = r.relacionTonelaje;
  if (tonRel != null) {
    const tonPct = (tonRel * 100).toFixed(0);
    const nec = r.fuerzaCierreNecesaria != null ? r.fuerzaCierreNecesaria.toFixed(0) : "—";
    const cap = m.tonelaje;
    if (tonRel > 1) {
      hasWarn = true;
      parts.push(T.ton_over(nec, cap));
    } else if (tonRel > 0.9) {
      hasWarn = true;
      parts.push(T.ton_warn(nec, cap, tonPct));
    } else if (tonRel >= 0.5) {
      parts.push(T.ton_ok(nec, cap, tonPct));
    } else {
      parts.push(T.ton_low(nec, cap, tonPct));
    }
  }

  if (is2K) {
    parts.push(T.is2K_text(m.diametroHusillo, m.diametroHusilloSecundario));
  }

  return {
    text: parts.length > 0 ? parts.join(" ") : T.explicacion_default,
    hasWarning: hasWarn,
  };
}

// ═══════════════════════════════════════════════════════════════
// PRINT REPORT COMPONENT
// ═══════════════════════════════════════════════════════════════
function PrintReport({ s, top }) {
  if (!top || !top.res.valid) return null;
  const r = top.res;
  const m = top.maquina;
  const is2K = r.mode === "2K";

  const T = TRANS[s.idioma || "es"];
  const { text: explanation, hasWarning: explHasWarning } = generateExplanation(top, s, T);

  const date = new Date().toLocaleDateString(s.idioma === "en" ? "en-GB" : "es-ES", {
    day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
  });

  const utilSt = is2K ? null : window.statusUtilizacion(r.porcentajeUtilizacion);
  const permSt = is2K ? null : window.statusPermanencia(r.tiempoPermanencia, r.tiempoMaxMaterial);
  const ldSt   = is2K ? null : window.statusRatioLD(r.ratioLD);
  const tonSt  = is2K ? null : window.statusTonelaje(r.relacionTonelaje);
  const anyWarning = explHasWarning;

  return (
    <div id="print-report" style={{
      fontFamily: "Inter, -apple-system, sans-serif",
      color: "#0f172a", background: "#fff",
      padding: 0, maxWidth: 800, margin: "0 auto",
    }}>
      <style>{`
        @media print {
          body { margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          @page { size: A4; margin: 0; }
          #print-report { page-break-inside: avoid; }
        }
        .print-header { display: flex; align-items: center; justify-content: space-between; padding: 6mm 12mm 8px; border-bottom: 2px solid #059669; }
        .print-body { padding: 10px 12mm; }
        .print-footer { padding: 6px 12mm 5mm; border-top: 1px solid #e2e8f0; font-size: 9px; color: #94a3b8; text-align: center; }
        .info-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 8px 0 0; }
        .info-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px 10px; }
        .info-label { font-size: 9px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.4px; }
        .info-value { font-size: 12px; font-weight: 700; color: #0f172a; margin-top: 2px; }
        .scheme-img { width: 100%; max-height: 130px; object-fit: contain; display: block; }
      `}</style>

      {/* ═══ HEADER ═══ */}
      <div className="print-header">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img src="logo.png?v=wp1" alt="Walter Pack" style={{ height: 30, width: "auto" }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", lineHeight: 1.1 }}>{T.procesoInyeccion}</div>
            <div style={{ fontSize: 9, color: "#64748b" }}>{T.cumplimiento}</div>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 8, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.5 }}>{T.informeTecnico}</div>
          <div style={{ fontSize: 8, color: "#94a3b8", marginTop: 1 }}>{date}</div>
        </div>
      </div>

      {/* ═══ BODY ═══ */}
      <div className="print-body">

        {/* ── Info Grid ── */}
        <div className="info-grid">
          <div className="info-box">
            <div className="info-label">{T.planta}</div>
            <div className="info-value">
              {s.ubicacion === "CLIENTE" && s.clienteNombre ? s.clienteNombre : s.ubicacion}
            </div>
          </div>
          <div className="info-box">
            <div className="info-label">{T.sala}</div>
            <div className="info-value">{s.ubicacion === "CLIENTE" ? "—" : s.celula}</div>
          </div>
          <div className="info-box">
            <div className="info-label">{T.tipoInyeccion}</div>
            <div className="info-value">{is2K ? T.tipo2K : T.tipo1K}</div>
          </div>
          <div className="info-box">
            <div className="info-label">{T.tiempoCiclo}</div>
            <div className="info-value">{s.tCicloN > 0 ? `${s.tCicloN} ${T.seg}` : "—"}</div>
          </div>
        </div>

        {/* ── Datos de la pieza ── */}
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#6366f1", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 }}>
            {T.datosPieza}
          </div>

          {is2K ? (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div style={{ border: "1px solid #e0e7ff", borderRadius: 8, padding: "10px 14px", borderLeft: "3px solid #6366f1" }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#6366f1", textTransform: "uppercase", marginBottom: 6 }}>{T.comp1}</div>
                <div style={{ marginBottom: 4 }}>
                  <span style={{ fontSize: 9, color: "#64748b" }}>{T.lblMaterial} </span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#0f172a" }}>{s.materialNombre}</span>
                </div>
                <div style={{ marginBottom: 4 }}>
                  <span style={{ fontSize: 9, color: "#64748b" }}>{T.lblPeso} </span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#0f172a", fontFamily: "JetBrains Mono, monospace" }}>{s.c1.pesoInyectadaN ? `${s.c1.pesoInyectadaN.toFixed(2)} g` : "—"}</span>
                </div>
                <div>
                  <span style={{ fontSize: 9, color: "#64748b" }}>{T.lblVolumen} </span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#0f172a", fontFamily: "JetBrains Mono, monospace" }}>{s.c1.volumenN ? `${s.c1.volumenN.toFixed(2)} cm³` : "—"}</span>
                </div>
              </div>
              <div style={{ border: "1px solid #d1fae5", borderRadius: 8, padding: "10px 14px", borderLeft: "3px solid #059669" }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#059669", textTransform: "uppercase", marginBottom: 6 }}>{T.comp2}</div>
                <div style={{ marginBottom: 4 }}>
                  <span style={{ fontSize: 9, color: "#64748b" }}>{T.lblMaterial} </span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#0f172a" }}>{s.materialNombre2}</span>
                </div>
                <div style={{ marginBottom: 4 }}>
                  <span style={{ fontSize: 9, color: "#64748b" }}>{T.lblPeso} </span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#0f172a", fontFamily: "JetBrains Mono, monospace" }}>{s.c2.pesoInyectadaN ? `${s.c2.pesoInyectadaN.toFixed(2)} g` : "—"}</span>
                </div>
                <div>
                  <span style={{ fontSize: 9, color: "#64748b" }}>{T.lblVolumen} </span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#0f172a", fontFamily: "JetBrains Mono, monospace" }}>{s.c2.volumenN ? `${s.c2.volumenN.toFixed(2)} cm³` : "—"}</span>
                </div>
              </div>
              <div style={{ gridColumn: "1 / -1", background: "#f8fafc", borderRadius: 8, padding: "8px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 10, color: "#475569" }}>{T.pesoTotal}</span>
                <span style={{ fontSize: 14, fontWeight: 700, fontFamily: "JetBrains Mono, monospace", color: "#0f172a" }}>{s.pesoInyectadaN ? `${s.pesoInyectadaN.toFixed(2)} g` : "—"}</span>
              </div>
            </div>
          ) : (
            <div style={{ border: "1px solid #e0e7ff", borderRadius: 8, padding: "10px 14px", borderLeft: "3px solid #6366f1" }}>
              <div style={{ marginBottom: 4 }}>
                <span style={{ fontSize: 9, color: "#64748b" }}>{T.lblMaterial} </span>
                <span style={{ fontSize: 12, fontWeight: 600, color: "#0f172a" }}>{s.materialNombre}</span>
              </div>
              <div style={{ marginBottom: 4 }}>
                <span style={{ fontSize: 9, color: "#64748b" }}>{T.lblPesoIny} </span>
                <span style={{ fontSize: 12, fontWeight: 600, color: "#0f172a", fontFamily: "JetBrains Mono, monospace" }}>{s.c1.pesoInyectadaN ? `${s.c1.pesoInyectadaN.toFixed(2)} g` : "—"}</span>
              </div>
              <div>
                <span style={{ fontSize: 9, color: "#64748b" }}>{T.lblVolumen} </span>
                <span style={{ fontSize: 12, fontWeight: 600, color: "#0f172a", fontFamily: "JetBrains Mono, monospace" }}>{s.c1.volumenN ? `${s.c1.volumenN.toFixed(2)} cm³` : "—"}</span>
              </div>
            </div>
          )}
        </div>

        {/* ─── ESQUEMA MÁQUINA INYECCIÓN ─── */}
        <div style={{ marginTop: 12, background: "#f8fafc", borderRadius: 8, padding: 6, border: "1px solid #eef2f6" }}>
          <img src="Image_01.png" alt="Injection machine scheme" className="scheme-img" />
        </div>

        {/* ─── MÁQUINA SELECCIONADA ─── */}
        <div style={{ marginTop: 12 }}>
          <div style={{
            background: anyWarning
              ? "linear-gradient(135deg, #d97706, #f59e0b)"
              : "linear-gradient(135deg, #059669, #10b981)",
            borderRadius: 10, padding: "12px 18px",
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <div>
              <div style={{ color: "rgba(255,255,255,0.9)", fontSize: 9, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>{T.maquinaSeleccionada}</div>
              <div style={{ color: "#fff", fontSize: 16, fontWeight: 700, marginTop: 2 }}>{m.maquina}</div>
              <div style={{ color: "rgba(255,255,255,0.85)", fontSize: 10, marginTop: 2 }}>{m.marca} · {m.ubicacion} · {m.tonelaje} t</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: "rgba(255,255,255,0.85)", fontSize: 9 }}>{T.tonelaje}</div>
              <div style={{ color: "#fff", fontSize: 26, fontWeight: 800, fontFamily: "JetBrains Mono, monospace", lineHeight: 1 }}>{m.tonelaje}<span style={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }}>t</span></div>
            </div>
          </div>

          {is2K ? (
            <div style={{ marginTop: 10 }}>
              <Husillo2KRow res={r.resPrincipal} title={`${T.husilloPpal} · Ø${m.diametroHusillo}`} sub={`${T.carreraMax} ${m.dosisMaxHusillo} mm`} accent="#059669" T={T} />
              <div style={{ height: 8 }} />
              <Husillo2KRow res={r.resSecundario} title={`${T.husilloSec} · Ø${m.diametroHusilloSecundario}`} sub={`${T.carreraMax} ${m.dosisMaxHusilloSecundario} mm`} accent="#0891b2" T={T} />
              <div style={{ marginTop: 10, padding: "8px 14px", background: "#f0fdf4", borderRadius: 8, border: "1px solid #bbf7d0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#059669", textTransform: "uppercase" }}>{T.fCierreComb}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", fontFamily: "JetBrains Mono, monospace" }}>
                  {r.fuerzaCierreNecesaria != null ? r.fuerzaCierreNecesaria.toFixed(0) : "—"} t / {m.tonelaje} t
                  <span style={{ marginLeft: 6, color: "#059669" }}>({fmtPct(r.relacionTonelaje)})</span>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, marginTop: 10 }}>
                <MetricBox label={T.utilizacion} value={fmtPct(r.porcentajeUtilizacion)} status={utilSt} />
                <MetricBox label={T.permanencia} value={`${fmt(r.tiempoPermanencia, 1)} ${T.min}`} status={permSt} />
                <MetricBox label="L/D" value={fmt(r.ratioLD)} status={ldSt} />
                <MetricBox label={T.dosisReal} value={`${fmt(r.cm3DosisReal)} cm³`} />
                <MetricBox label={T.fCierre} value={fmtPct(r.relacionTonelaje)} status={tonSt} />
              </div>
              {r.fuerzaCierreNecesaria != null && (
                <div style={{ marginTop: 8, padding: "8px 14px", background: "#f0fdf4", borderRadius: 8, border: "1px solid #bbf7d0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: "#059669", textTransform: "uppercase" }}>{T.fCierreNec}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", fontFamily: "JetBrains Mono, monospace" }}>
                    {r.fuerzaCierreNecesaria.toFixed(0)} t
                    <span style={{ fontSize: 10, color: "#64748b", fontWeight: 400, marginLeft: 6 }}>/ {m.tonelaje} t {T.disponibles}</span>
                    <span style={{ marginLeft: 8, color: C[tonSt] || "#059669", fontSize: 12 }}>({fmtPct(r.relacionTonelaje)})</span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* ─── EXPLANATION ─── */}
        <div style={{ marginTop: 12, background: anyWarning ? "#fffbeb" : "#f0fdf4", borderRadius: 8, padding: "10px 14px", border: anyWarning ? "1px solid #fde68a" : "1px solid #bbf7d0" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: anyWarning ? "#d97706" : "#059669", textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 6 }}>
            {anyWarning ? T.analisis : T.porqueTitle}
          </div>
          <p style={{ fontSize: 11, color: "#334155", lineHeight: 1.55, margin: 0 }}>
            {explanation}
          </p>
        </div>
      </div>

      {/* ═══ FOOTER ═══ */}
      <div className="print-footer">
        <div>WalterPack Group — {T.procesoInyeccion} · {T.informeGen} {date}</div>
      </div>
    </div>
  );
}

function MetricBox({ label, value, status }) {
  const color = status ? getStatusColor(status) : "#0f172a";
  const bg = status ? CBg[status] : "#f8fafc";
  return (
    <div style={{ background: bg, borderRadius: 6, padding: "8px 10px", textAlign: "center", border: status ? `1px solid ${color}40` : "none" }}>
      <div style={{ fontSize: 8, fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.3 }}>{label}</div>
      <div style={{ fontSize: 13, fontWeight: 700, fontFamily: "JetBrains Mono, monospace", color, marginTop: 2 }}>{value}</div>
    </div>
  );
}

function Husillo2KRow({ res, title, sub, accent, T }) {
  if (!res) return null;
  const utilSt = window.statusUtilizacion(res.porcentajeUtilizacion);
  const permSt = window.statusPermanencia(res.tiempoPermanencia, res.tiempoMaxMaterial);
  const ldSt = window.statusRatioLD(res.ratioLD);
  return (
    <div style={{ background: "#f8fafc", borderRadius: 8, padding: "8px 12px", borderLeft: `3px solid ${accent}` }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 5 }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: accent, textTransform: "uppercase", letterSpacing: 0.6 }}>{title}</div>
        <div style={{ fontSize: 9, color: "#94a3b8", fontFamily: "JetBrains Mono, monospace" }}>{sub}</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
        <MetricBox label={T.utilizacion} value={fmtPct(res.porcentajeUtilizacion)} status={utilSt} />
        <MetricBox label={T.permanencia} value={res.tiempoPermanencia != null ? `${fmt(res.tiempoPermanencia, 1)} ${T.min}` : "—"} status={permSt} />
        <MetricBox label="L/D" value={fmt(res.ratioLD)} status={ldSt} />
        <MetricBox label={T.dosisReal} value={res.cm3DosisReal != null ? `${fmt(res.cm3DosisReal)} cm³` : "—"} />
      </div>
    </div>
  );
}

window.PrintReport = PrintReport;
