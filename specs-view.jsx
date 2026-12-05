// ═══════════════════════════════════════════════════════════════
// SPECS VIEW — Ficha técnica de inyectoras (Barcelona, Igorre, Alicante, México)
// Datos: window.MACHINE_SPECS / MACHINE_FIELD_LABELS / MACHINE_SECTION_LABELS
// (extraídos de ESPECIFICACIONES CENTROS PRODUCTIVOS INYECCION.xlsx)
// Solo lectura. No toca la lógica del selector (INYECTORAS).
// ═══════════════════════════════════════════════════════════════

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

// ─── Una sección de la ficha (Generalidades / Cierre / …) ───
function SectionCard({ sectionLabel, fields, data, showEmpty }) {
  const rows = Object.keys(fields).filter(k => showEmpty || hasValue(data[k]));
  if (rows.length === 0) return null;

  return (
    <section className="panel">
      <div className="panel-head"><h2>{sectionLabel}</h2></div>
      <table className="spec">
        <tbody>
          {rows.map(k => {
            const empty = !hasValue(data[k]);
            return (
              <tr key={k}>
                <th scope="row">{fields[k]}</th>
                <td className={empty ? "na" : ""}>{empty ? "—" : <MultiLineValue value={data[k]} />}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

// ─── Ficha completa de una máquina ───
function MachineSheet({ machine, showEmpty }) {
  const FL = window.MACHINE_FIELD_LABELS;
  const SL = window.MACHINE_SECTION_LABELS;
  const g = machine.general;
  const meta = [g.marca, hasValue(g.anio) ? g.anio : null, hasValue(g.especificacion) && g.especificacion !== "*" ? g.especificacion : null]
    .filter(Boolean).join(", ");

  return (
    <div>
      <div className="panel sheet-head">
        <div>
          <div className="hint">Inyectora {machine.numero}, {nombrePlantaSpecs(machinePlanta(machine))}</div>
          <h2 className="rec-name"><MultiLineValue value={machineTitle(machine)} /></h2>
          {meta && <div className="rec-meta">{meta}</div>}
        </div>
        <div className="rec-ton">
          <div className="hint">Fuerza de cierre</div>
          <div className="big-figure">
            {hasValue(machine.cierre.fuerzaCierre) ? <>{machine.cierre.fuerzaCierre}<small>t</small></> : "—"}
          </div>
        </div>
      </div>

      <div className="sheet-grid">
        {["general", "cierre", "inyeccion", "perifericos"].map(sec => (
          <SectionCard
            key={sec}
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

const nombrePlantaSpecs = (p) => window.plantaLabel(p);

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

  return (
    <div className="page">
      <div className="page-head">
        <h1>Fichas técnicas</h1>
        <p>Especificaciones de {machines.length} inyectoras, tomadas del Excel de centros productivos y de las hojas técnicas de cada fabricante.</p>
      </div>

      <div className="toolbar">
        <div className="chips" role="group" aria-label="Planta">
          {plantas.map(p => (
            <button key={p} aria-pressed={plantaFiltro === p} onClick={() => setPlantaFiltro(p)}>
              {p === "TODAS" ? "Todas las plantas" : nombrePlantaSpecs(p)}
            </button>
          ))}
        </div>
        <input
          className="input"
          type="search"
          placeholder="Buscar por número, marca o modelo"
          aria-label="Buscar máquina"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <select className="input" style={{ width: "auto", minWidth: 160 }} value={marcaFiltro} onChange={e => setMarcaFiltro(e.target.value)} aria-label="Marca">
          {marcas.map(mk => <option key={mk} value={mk}>{mk === "TODAS" ? "Todas las marcas" : mk}</option>)}
        </select>
        <label className="hint" style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", marginLeft: "auto" }}>
          <input type="checkbox" checked={showEmpty} onChange={e => setShowEmpty(e.target.checked)} />
          Mostrar campos vacíos
        </label>
      </div>

      <div className="specs">
        <nav className="panel mlist" aria-label="Máquinas">
          <div className="panel-head"><span className="aside">{filtered.length} {filtered.length === 1 ? "máquina" : "máquinas"}</span></div>
          {filtered.length === 0 && (
            <div className="panel-body hint">Ninguna máquina coincide con la búsqueda.</div>
          )}
          {filtered.map(m => (
            <button key={m.numero} aria-current={m.numero === selNum ? "true" : undefined} onClick={() => setSelNum(m.numero)}>
              <span className="n">{m.numero}</span>
              <span style={{ minWidth: 0 }}>
                <span className="t">{machineTitle(m)}</span>
                <span className="s">
                  {[m.general.marca, hasValue(m.cierre.fuerzaCierre) ? `${m.cierre.fuerzaCierre} t` : null, plantaFiltro === "TODAS" ? nombrePlantaSpecs(machinePlanta(m)) : null].filter(Boolean).join(", ")}
                </span>
              </span>
            </button>
          ))}
        </nav>

        <div>
          {selected
            ? <MachineSheet machine={selected} showEmpty={showEmpty} />
            : <div className="panel panel-body hint">Elige una máquina de la lista.</div>}
        </div>
      </div>
    </div>
  );
}

window.SpecsView = SpecsView;
