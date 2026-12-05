// ═══════════════════════════════════════════════════════════════
// SPECS VIEW — Ficha técnica de inyectoras (Barcelona, Igorre, Alicante, México)
// Datos: window.MACHINE_SPECS / MACHINE_FIELD_LABELS / MACHINE_SECTION_LABELS
// (extraídos de ESPECIFICACIONES CENTROS PRODUCTIVOS INYECCION.xlsx)
// Solo lectura. No toca la lógica del selector (INYECTORAS).
// ═══════════════════════════════════════════════════════════════

const SECTION_ICON = {
  general: "📋",
  cierre: "🔒",
  inyeccion: "💉",
  perifericos: "🤖",
};

// Renderiza un valor que puede contener saltos de línea (\n) del Excel.
function MultiLineValue({ value }) {
  const parts = String(value).split("\n");
  return parts.map((p, i) => (
    <React.Fragment key={i}>
      {i > 0 && <br />}
      {p}
    </React.Fragment>
  ));
}

// ¿El campo tiene contenido útil?
function hasValue(v) {
  return v != null && String(v).trim() !== "";
}

// Título legible de una máquina.
function machineTitle(m) {
  const modelo = (m.general.modelo || "").replace(/\n/g, " ").trim();
  return modelo || m.general.marca || `INY ${m.numero}`;
}

// Planta a la que pertenece la máquina, deducida del prefijo de su número
// (IG- Igorre, MX- México, AL- Alicante; sin prefijo = Barcelona).
function machinePlanta(m) {
  const n = String(m.numero || "");
  if (n.startsWith("IG-")) return "IGORRE";
  if (n.startsWith("MX-")) return "MEXICO";
  if (n.startsWith("AL-")) return "ALICANTE";
  return "BARCELONA";
}

// ─── Tarjeta de una sección (Generalidades / Cierre / …) ───
function SectionCard({ sectionKey, sectionLabel, fields, data, showEmpty }) {
  const rows = Object.keys(fields).filter(k => showEmpty || hasValue(data[k]));
  if (rows.length === 0) return null;

  return (
    <div style={{
      background: "#fff",
      borderRadius: 14,
      border: "1px solid #e5e7eb",
      overflow: "hidden",
      boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
    }}>
      <div style={{
        padding: "12px 16px",
        background: "linear-gradient(135deg, #6366f115, #6366f108)",
        borderBottom: "1px solid #eef2f7",
        display: "flex", alignItems: "center", gap: 8,
        fontSize: 13, fontWeight: 700, color: "#0f172a",
      }}>
        <span>{SECTION_ICON[sectionKey] || "•"}</span>
        {sectionLabel}
      </div>
      <div>
        {rows.map((k, i) => {
          const empty = !hasValue(data[k]);
          return (
            <div key={k} style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1.3fr) minmax(0, 1fr)",
              gap: 12,
              padding: "8px 16px",
              background: i % 2 ? "#fafbfc" : "#fff",
              fontSize: 12.5,
              alignItems: "start",
            }}>
              <div style={{ color: "#64748b" }}>{fields[k]}</div>
              <div style={{
                color: empty ? "#cbd5e1" : "#0f172a",
                fontWeight: empty ? 400 : 600,
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
                textAlign: "right",
                wordBreak: "break-word",
              }}>
                {empty ? "—" : <MultiLineValue value={data[k]} />}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Ficha completa de una máquina ───
function MachineSheet({ machine, showEmpty }) {
  const FL = window.MACHINE_FIELD_LABELS;
  const SL = window.MACHINE_SECTION_LABELS;
  const g = machine.general;

  return (
    <div>
      {/* Cabecera de la ficha */}
      <div style={{
        display: "flex", alignItems: "center", gap: 16, marginBottom: 20,
        padding: "18px 20px", borderRadius: 16,
        background: "linear-gradient(135deg, #0f172a, #1e293b)",
        color: "#fff",
      }}>
        <div style={{
          minWidth: 56, height: 56, borderRadius: 12,
          background: "rgba(99,102,241,0.25)", border: "1px solid rgba(99,102,241,0.5)",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        }}>
          <div style={{ fontSize: 9, opacity: 0.7, letterSpacing: 0.5 }}>INY</div>
          <div style={{ fontSize: 20, fontWeight: 800, lineHeight: 1, fontFamily: "'JetBrains Mono', monospace" }}>
            {machine.numero}
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.2 }}>
            <MultiLineValue value={machineTitle(machine)} />
          </div>
          <div style={{ fontSize: 12, opacity: 0.8, marginTop: 2 }}>
            {g.marca}{hasValue(g.anio) ? ` · ${g.anio}` : ""}{hasValue(g.especificacion) && g.especificacion !== "*" ? ` · ${g.especificacion}` : ""}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 9, opacity: 0.7, letterSpacing: 0.5 }}>FUERZA CIERRE</div>
          <div style={{ fontSize: 20, fontWeight: 800, fontFamily: "'JetBrains Mono', monospace" }}>
            {hasValue(machine.cierre.fuerzaCierre) ? `${machine.cierre.fuerzaCierre} Tn` : "—"}
          </div>
        </div>
      </div>

      {/* Secciones */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {["general", "cierre", "inyeccion", "perifericos"].map(sec => (
          <SectionCard
            key={sec}
            sectionKey={sec}
            sectionLabel={SL[sec]}
            fields={FL[sec]}
            data={machine[sec]}
            showEmpty={showEmpty}
          />
        ))}
      </div>
    </div>
  );
}

const PLANTAS = ["BARCELONA", "IGORRE", "ALICANTE", "MEXICO"];

function SpecsView({ initialNumero }) {
  const machines = window.MACHINE_SPECS || [];
  const initial = machines.find(m => m.numero === initialNumero);
  const [query, setQuery] = React.useState("");
  const [plantaFiltro, setPlantaFiltro] = React.useState(initial ? machinePlanta(initial) : "TODAS");
  const [marcaFiltro, setMarcaFiltro] = React.useState("TODAS");
  const [showEmpty, setShowEmpty] = React.useState(false);
  const [selNum, setSelNum] = React.useState(initial ? initial.numero : (machines[0] ? machines[0].numero : null));

  const plantas = React.useMemo(
    () => ["TODAS", ...PLANTAS.filter(p => machines.some(m => machinePlanta(m) === p))],
    [machines]
  );

  // Las marcas disponibles dependen de la planta elegida.
  const machinesEnPlanta = React.useMemo(
    () => plantaFiltro === "TODAS" ? machines : machines.filter(m => machinePlanta(m) === plantaFiltro),
    [machines, plantaFiltro]
  );

  const marcas = React.useMemo(
    () => ["TODAS", ...[...new Set(machinesEnPlanta.map(m => m.general.marca).filter(Boolean))].sort()],
    [machinesEnPlanta]
  );

  // Si la marca seleccionada no existe en la nueva planta, resetea el filtro.
  React.useEffect(() => {
    if (!marcas.includes(marcaFiltro)) setMarcaFiltro("TODAS");
  }, [marcas, marcaFiltro]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return machinesEnPlanta.filter(m => {
      if (marcaFiltro !== "TODAS" && m.general.marca !== marcaFiltro) return false;
      if (!q) return true;
      const hay = `${m.numero} ${m.general.marca} ${m.general.modelo} ${m.general.especificacion}`.toLowerCase();
      return hay.includes(q);
    });
  }, [machinesEnPlanta, query, marcaFiltro]);

  // Mantener la selección válida al filtrar.
  React.useEffect(() => {
    if (filtered.length && !filtered.find(m => m.numero === selNum)) {
      setSelNum(filtered[0].numero);
    }
  }, [filtered, selNum]);

  const selected = machines.find(m => m.numero === selNum) || filtered[0] || null;

  const inputStyle = {
    width: "100%", padding: "9px 12px", borderRadius: 10,
    border: "1px solid #d1d5db", fontSize: 13, fontFamily: "Inter, sans-serif",
    outline: "none", background: "#fff",
  };

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 28px" }}>
      {/* Encabezado */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 20, fontWeight: 800, color: "#0f172a" }}>📋 Ficha técnica de máquinas</div>
        <div style={{ fontSize: 12.5, color: "#64748b", marginTop: 3 }}>
          Especificaciones completas de {machines.length} inyectoras · fuente: Excel de centros productivos y hojas técnicas oficiales de fabricante
        </div>
      </div>

      {/* Filtro de planta */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        {plantas.map(p => (
          <button
            key={p}
            onClick={() => setPlantaFiltro(p)}
            style={{
              padding: "8px 16px", borderRadius: 10, fontSize: 12.5, cursor: "pointer",
              border: plantaFiltro === p ? "1px solid #0f172a" : "1px solid #e5e7eb",
              background: plantaFiltro === p ? "#0f172a" : "#fff",
              color: plantaFiltro === p ? "#fff" : "#475569",
              fontWeight: plantaFiltro === p ? 700 : 600,
              fontFamily: "Inter, sans-serif", transition: "all .15s ease",
            }}
          >{p === "TODAS" ? "Todas las plantas" : p.charAt(0) + p.slice(1).toLowerCase()}</button>
        ))}
      </div>

      {/* Barra de herramientas */}
      <div style={{
        display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap",
        marginBottom: 16, padding: "12px 14px", background: "#fff",
        borderRadius: 12, border: "1px solid #e5e7eb",
      }}>
        <div style={{ flex: "1 1 240px", minWidth: 200, position: "relative" }}>
          <input
            style={{ ...inputStyle, paddingLeft: 32 }}
            placeholder="Buscar por nº, marca, modelo…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", fontSize: 13 }}>🔎</span>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {marcas.map(mk => (
            <button
              key={mk}
              onClick={() => setMarcaFiltro(mk)}
              style={{
                padding: "7px 12px", borderRadius: 999, fontSize: 12, cursor: "pointer",
                border: marcaFiltro === mk ? "1px solid #6366f1" : "1px solid #e5e7eb",
                background: marcaFiltro === mk ? "#6366f1" : "#fff",
                color: marcaFiltro === mk ? "#fff" : "#475569",
                fontWeight: marcaFiltro === mk ? 700 : 500,
                fontFamily: "Inter, sans-serif", transition: "all .15s ease",
              }}
            >{mk === "TODAS" ? "Todas" : mk}</button>
          ))}
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#64748b", cursor: "pointer", marginLeft: "auto" }}>
          <input type="checkbox" checked={showEmpty} onChange={e => setShowEmpty(e.target.checked)} />
          Mostrar campos vacíos
        </label>
      </div>

      {/* Maestro-detalle */}
      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 18, alignItems: "start" }}>
        {/* Lista de máquinas */}
        <div style={{
          background: "#fff", borderRadius: 14, border: "1px solid #e5e7eb",
          overflow: "hidden", position: "sticky", top: 72,
          maxHeight: "calc(100vh - 96px)", overflowY: "auto",
        }}>
          <div style={{ padding: "10px 14px", fontSize: 11, fontWeight: 700, color: "#94a3b8", letterSpacing: 0.5, borderBottom: "1px solid #f1f5f9" }}>
            {filtered.length} MÁQUINA{filtered.length === 1 ? "" : "S"}
          </div>
          {filtered.length === 0 && (
            <div style={{ padding: 20, fontSize: 12.5, color: "#94a3b8", textAlign: "center" }}>Sin resultados</div>
          )}
          {filtered.map(m => {
            const active = m.numero === selNum;
            return (
              <button
                key={m.numero}
                onClick={() => setSelNum(m.numero)}
                style={{
                  width: "100%", textAlign: "left", cursor: "pointer",
                  padding: "10px 14px", border: "none",
                  borderLeft: active ? "3px solid #6366f1" : "3px solid transparent",
                  background: active ? "#eef2ff" : "transparent",
                  display: "flex", alignItems: "center", gap: 10,
                  fontFamily: "Inter, sans-serif",
                }}
              >
                <span style={{
                  minWidth: 30, textAlign: "center", fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 13, fontWeight: 800, color: active ? "#6366f1" : "#94a3b8",
                }}>{m.numero}</span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {machineTitle(m)}
                  </span>
                  <span style={{ display: "block", fontSize: 11, color: "#94a3b8" }}>
                    {m.general.marca}{hasValue(m.cierre.fuerzaCierre) ? ` · ${m.cierre.fuerzaCierre} Tn` : ""}
                    {plantaFiltro === "TODAS" ? ` · ${machinePlanta(m)}` : ""}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Ficha */}
        <div>
          {selected
            ? <MachineSheet machine={selected} showEmpty={showEmpty} />
            : <div style={{ padding: 40, textAlign: "center", color: "#94a3b8" }}>Selecciona una máquina</div>}
        </div>
      </div>
    </div>
  );
}

window.SpecsView = SpecsView;
