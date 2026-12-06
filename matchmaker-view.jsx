// ═══════════════════════════════════════════════════════════════
// SELECTOR DE MÁQUINA — formulario lateral + máquina recomendada + tabla
// ═══════════════════════════════════════════════════════════════

const { fmt, fmtPct } = window;

const val2K = (p, sec, formatter) => {
  if (p == null && sec == null) return "—";
  return `${p != null ? formatter(p) : "—"} / ${sec != null ? formatter(sec) : "—"}`;
};
const worstStatus = (...sts) => {
  const order = { high: 4, warn: 3, low: 2, ok: 1, neutral: 0 };
  return sts.reduce((w, x) => (order[x] || 0) > (order[w] || 0) ? x : w, "neutral");
};
const conUnidad = (v, d, u) => (v == null || isNaN(v)) ? "—" : `${fmt(v, d)} ${u}`;
// Puntuación interna (≈ -100…120) → 0…100 para mostrar
const scoreToPct = (score) => Math.round(Math.max(0, Math.min(100, ((score + 100) / 220) * 100)));

function Dot({ status }) {
  return <span className={`dot st-${status || "neutral"}`} />;
}
function StatusCell({ status, children }) {
  return <span className={`cell-st st-${status || "neutral"}`}><Dot status={status} />{children}</span>;
}

// ═══════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════
function MatchmakerView({ s, onSelectMachine, selectedMachineName, onVerFicha }) {
  const [compareIds, setCompareIds] = React.useState([]);
  const kFilter = s.tipoInyeccion;
  const setKFilter = s.setTipoInyeccion;
  const filtered = kFilter === "2K" ? s.resultados.filter(r => r.maquina.dosKa === "SI") : s.resultados;
  const sorted = [...filtered].sort((a, b) => b.score - a.score);
  const top = sorted[0];
  const [activeTab, setActiveTab] = React.useState("all");
  const [expandedId, setExpandedId] = React.useState(null);

  const toggleCompare = (key) => {
    setCompareIds(prev => prev.includes(key) ? prev.filter(x => x !== key) : [...prev, key].slice(-2));
  };
  const compared = compareIds.map(id => sorted.find(x => x.maquina.maquina === id)).filter(Boolean);

  // Máquina mostrada arriba: la elegida por el usuario, o la recomendada si no hay elección
  // (o si la elegida ya no está en la lista, p. ej. al cambiar a 2K).
  const elegida = selectedMachineName ? sorted.find(x => x.maquina.maquina === selectedMachineName) : null;
  const shown = elegida && elegida.res.valid ? elegida : top;
  const esRecomendada = !!top && shown === top;
  const elegir = (item) => {
    onSelectMachine(item);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="workspace">
      <Sidebar s={s} kFilter={kFilter} setKFilter={setKFilter} />

      <div className="results">
        {top && top.res.valid && s.pesoInyectadaN > 0 ? (
          <>
            <Recommended top={shown} s={s} esRecomendada={esRecomendada} recomendada={top} onVolver={() => elegir(top)} />
            <ComparisonPanel compared={compared} toggleCompare={toggleCompare} />
            <MachineTable
              sorted={sorted}
              compareIds={compareIds}
              toggleCompare={toggleCompare}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              expandedId={expandedId}
              setExpandedId={setExpandedId}
              onSelectMachine={elegir}
              selectedMachineName={shown.maquina.maquina}
              recomendadaName={top.maquina.maquina}
              onVerFicha={onVerFicha}
            />
          </>
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// FORMULARIO LATERAL
// ═══════════════════════════════════════════════════════════════
function F({ label, unit, children, title }) {
  return (
    <label className="field" title={title}>
      <span>{label}{unit && <small>{unit}</small>}</span>
      {children}
    </label>
  );
}

function Sidebar({ s, kFilter, setKFilter }) {
  const num = (value, set, extra = {}) => (
    <input className="input" type="number" value={value} onChange={e => set(e.target.value)} placeholder="0" {...extra} />
  );
  const en = s.idioma === "en";
  const fotoRef = React.useRef(null);

  // Reduce la imagen (máx. 1000 px) y la guarda como JPEG para el informe
  const cargarFoto = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1000 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const g = c.getContext("2d");
      g.fillStyle = "#ffffff"; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      s.setFotoPieza(c.toDataURL("image/jpeg", 0.88));
      URL.revokeObjectURL(url);
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  };

  return (
    <aside className="sidebar">
      <div className="fs">
        <div className={s.ubicacion === "CLIENTE" ? "" : "grid-2"}>
          <F label="Planta">
            <select className="input" value={s.ubicacion} onChange={e => s.setUbicacion(e.target.value)}>
              {window.UBICACIONES.map(u => <option key={u} value={u}>{window.plantaLabel(u)}</option>)}
              <option value="CLIENTE">Máquina de cliente</option>
            </select>
          </F>
          {s.ubicacion !== "CLIENTE" && (
            <F label="Sala">
              <select className="input" value={s.celula} onChange={e => s.setCelula(e.target.value)}>
                {window.CELULAS.map(c => <option key={c}>{c}</option>)}
              </select>
            </F>
          )}
        </div>
        {s.ubicacion === "CLIENTE" && (
          <>
            <F label="Cliente"><input className="input" type="text" value={s.clienteNombre} onChange={e => s.setClienteNombre(e.target.value)} /></F>
            <F label="Máquina"><input className="input" type="text" value={s.clienteDesc} onChange={e => s.setClienteDesc(e.target.value)} placeholder="Modelo o referencia" /></F>
            <F label="Fuerza de cierre" unit="t">{num(s.clienteFuerzaCierre, s.setClienteFuerzaCierre)}</F>
            <div className="grid-2">
              <F label="Ø husillo" unit="mm">{num(s.clienteDiametroHusillo, s.setClienteDiametroHusillo)}</F>
              <F label="Carrera máx." unit="mm">{num(s.clienteCarreraMax, s.setClienteCarreraMax)}</F>
            </div>
          </>
        )}
      </div>

      <div className="fs">
        <div className="seg" role="group" aria-label="Tipo de inyección">
          {[{ k: "1K", l: "1K, un material" }, { k: "2K", l: "2K, bimaterial" }].map(o => (
            <button key={o.k} aria-pressed={kFilter === o.k} onClick={() => setKFilter(o.k)}>{o.l}</button>
          ))}
        </div>
        {kFilter === "2K" && <h3 style={{ fontSize: 13, marginTop: 4 }}>Componente 1</h3>}
        <CForm
          material={s.materialNombre} setMaterial={s.setMaterialNombre}
          vol={s.volumen} setVol={s.setVolumen} peso={s.c1.pesoInyectadaN}
          ancho={s.anchoPieza} setAncho={s.setAnchoPieza}
          largo={s.largoPieza} setLargo={s.setLargoPieza}
          cav={s.nCavidades} setCav={s.setNCavidades} readOnly={false}
          espesor={s.espesor} setEspesor={s.setEspesor}
          tRefrig={s.c1.tiempoRefrigeracion} showRefrig={kFilter === "2K"}
          dens={s.c1.densidad} tmax={s.c1.tiempoMaxMaterial} />
      </div>

      {kFilter === "2K" && (
        <div className="fs">
          <h3>Componente 2</h3>
          <CForm
            material={s.materialNombre2} setMaterial={s.setMaterialNombre2}
            vol={s.volumen2} setVol={s.setVolumen2} peso={s.c2.pesoInyectadaN}
            ancho={s.anchoPieza2} setAncho={s.setAnchoPieza2}
            largo={s.largoPieza2} setLargo={s.setLargoPieza2}
            cav={s.nCavidades} setCav={s.setNCavidades} readOnly={true}
            espesor={s.espesor2} setEspesor={s.setEspesor2}
            tRefrig={s.c2.tiempoRefrigeracion} showRefrig
            dens={s.c2.densidad} tmax={s.c2.tiempoMaxMaterial} />
        </div>
      )}

      <div className="fs">
        <div className="grid-2">
          <F label="Tiempo de ciclo" unit="s">{num(s.tCiclo, s.setTCiclo, { step: "0.1" })}</F>
          <F label="Piezas/hora" title={s.tCicloN > 0 ? "Con el ciclo introducido" : "Con el ciclo estimado"}>
            <input className="input" readOnly type="text" value={s.piezasHora != null ? Math.round(s.piezasHora).toLocaleString("es-ES") : ""} placeholder="—" />
          </F>
        </div>
        <div className="grid-3">
          <F label="Inyección" unit="s">{num(s.tInyeccionFase, s.setTInyeccionFase, { min: "0", step: "0.1" })}</F>
          <F label="Mantenim." unit="s" title="Mantenimiento / compactación">{num(s.tMantenimiento, s.setTMantenimiento, { min: "0", step: "0.1" })}</F>
          <F label="Apertura" unit="s" title="Apertura + expulsión + cierre del molde">{num(s.tApertura, s.setTApertura, { min: "0", step: "0.1" })}</F>
        </div>
        {/* Se oculta cuando el ciclo escrito ya es el estimado (tras pulsar «Usar») */}
        {s.tCicloEstimado != null && s.tCicloEstimado > 0 && !(s.tCicloN > 0 && Math.abs(s.tCicloN - s.tCicloEstimado) <= 0.051) && (
          <div className="estimate">
            <span>
              Estimado <b>{s.tCicloEstimado.toFixed(1)} s</b>, de ellos {s.tRefrigUsado.toFixed(1)} s de enfriamiento ({s.pctEnfriamiento.toFixed(0)} %)
            </span>
            <button className="btn btn-sm" onClick={() => s.setTCiclo(s.tCicloEstimado.toFixed(1))}>Usar</button>
          </div>
        )}
      </div>

      <div className="fs">
        <details>
          <summary>Molde <span style={{ fontWeight: 400, color: "var(--ink-3)" }}>(opcional)</span></summary>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
            <div className="grid-2">
              <F label="Sup. colada" unit="mm²">{num(s.superficieColada, s.setSuperficieColada)}</F>
              <F label="Coef. seguridad">{num(s.coefSeguridad, s.setCoefSeguridad, { step: "0.05", placeholder: "1.2" })}</F>
            </div>
          </div>
        </details>
      </div>

      <div className="fs result-box">
        <div className="grid-2">
          <div>
            <div className="hint">Área proyectada</div>
            <div className="big-figure">{s.areaPieza != null ? s.areaPieza.toFixed(1) : "—"}<small>cm²</small></div>
          </div>
          <div>
            <div className="hint">Fuerza de cierre</div>
            <div className="big-figure">{s.fuerzaCierre != null ? s.fuerzaCierre.toFixed(0) : "—"}<small>t</small></div>
          </div>
        </div>
        {s.fuerzaCierre != null && (s.fuerzaColada > 0 || s.fuerzaCorrederas > 0) && (
          <div className="hint">
            Pieza {s.fuerzaPieza.toFixed(1)} t
            {s.fuerzaColada > 0 && <>, colada {s.fuerzaColada.toFixed(1)} t</>}
            {s.fuerzaCorrederas > 0 && <>, correderas {s.fuerzaCorrederas.toFixed(1)} t</>}
          </div>
        )}
      </div>

      <div className="fs">
        <div className="row-inline">
        <div className="seg" role="group" aria-label="Idioma del informe">
          {[{ k: "es", l: "Español" }, { k: "en", l: "English" }].map(o => (
            <button key={o.k} aria-pressed={s.idioma === o.k} onClick={() => s.setIdioma(o.k)}>{o.l}</button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => {
          if (!s.pesoInyectadaN || s.pesoInyectadaN <= 0) {
            alert(en
              ? "Enter part data first (volume, width, length, cavities) to generate the report."
              : "Introduce primero los datos de la pieza (volumen, ancho, largo, cavidades) para generar el informe.");
            return;
          }
          window.print();
        }}>{en ? "Export PDF" : "Exportar PDF"}</button>
        </div>
        <div className="row-inline foto-row">
          <input ref={fotoRef} type="file" accept="image/*" style={{ display: "none" }}
            onChange={e => { cargarFoto(e.target.files[0]); e.target.value = ""; }} />
          {s.fotoPieza ? (
            <>
              <img src={s.fotoPieza} alt="" className="foto-mini" />
              <span className="hint" style={{ flex: 1 }}>{en ? "Part photo in report" : "Foto en el informe"}</span>
              <button className="btn btn-sm" onClick={() => fotoRef.current?.click()}>{en ? "Change" : "Cambiar"}</button>
              <button className="btn btn-sm" onClick={() => s.setFotoPieza("")}>{en ? "Remove" : "Quitar"}</button>
            </>
          ) : (
            <button className="btn btn-block" onClick={() => fotoRef.current?.click()}>{en ? "Add part photo" : "Añadir foto de la pieza"}</button>
          )}
        </div>
      </div>
    </aside>
  );
}

function CForm({ material, setMaterial, vol, setVol, peso, ancho, setAncho, largo, setLargo, cav, setCav, readOnly, espesor, setEspesor, tRefrig, dens, tmax, showRefrig }) {
  return (
    <>
      <F label="Material">
        <select className="input" value={material} onChange={e => setMaterial(e.target.value)}>
          {window.MATERIALES.map(m => <option key={m.material}>{m.material}</option>)}
        </select>
      </F>
      <div className="kv">
        <span>Densidad <b>{dens ? dens.toFixed(2) : "—"}</b> g/cm³</span>
        <span>Permanencia máx. <b>{tmax ?? "—"}</b> min</span>
      </div>
      <div className="grid-3">
        <F label="Volumen" unit="cm³"><input className="input" type="number" value={vol} onChange={e => setVol(e.target.value)} placeholder="0" /></F>
        <F label="Peso" unit="g" title="Peso inyectada, calculado"><input className="input" readOnly type="text" value={peso ? peso.toFixed(2) : ""} placeholder="calc." /></F>
        <F label="Cavidades" title={readOnly ? "Las del componente 1" : undefined}>
          {readOnly
            ? <input className="input" readOnly type="text" value={cav || ""} placeholder="—" />
            : <input className="input" type="number" value={cav} onChange={e => setCav(e.target.value)} placeholder="0" />}
        </F>
      </div>
      <div className="grid-3">
        <F label="Ancho" unit="mm"><input className="input" type="number" value={ancho} onChange={e => setAncho(e.target.value)} placeholder="0" /></F>
        <F label="Largo" unit="mm"><input className="input" type="number" value={largo} onChange={e => setLargo(e.target.value)} placeholder="0" /></F>
        {setEspesor && (
          <F label="Espesor" unit="mm" title="Espesor máximo: usa la sección más gruesa de la pieza">
            <input className="input" type="number" step="0.1" value={espesor} onChange={e => setEspesor(e.target.value)} placeholder="0" />
          </F>
        )}
      </div>
      {showRefrig && tRefrig != null && tRefrig > 0 && (
        <div className="hint">Enfriamiento estimado <b>{tRefrig.toFixed(1)} s</b></div>
      )}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
// MÁQUINA RECOMENDADA
// ═══════════════════════════════════════════════════════════════
function Recommended({ top, s, esRecomendada = true, recomendada, onVolver }) {
  const r = top.res;
  const m = top.maquina;
  const is2K = r.mode === "2K";

  return (
    <section className="panel">
      <div className="rec-head">
        <div>
          <div className="rec-kicker">{esRecomendada ? "Máquina recomendada" : "Máquina seleccionada"}</div>
          <h2 className="rec-name">{m.maquina}</h2>
          <div className="rec-meta">{m.marca}, {window.plantaLabel(m.ubicacion)}</div>
        </div>
        <div className="rec-ton">
          <div className="hint">Tonelaje</div>
          <div className="big-figure">{m.tonelaje}<small>t</small></div>
        </div>
      </div>

      {is2K ? (
        <div className="panel-body"><Hero2KTable top={top} s={s} /></div>
      ) : (
        <>
          <div className="metrics">
            <Metric label="Utilización del husillo" value={fmtPct(r.porcentajeUtilizacion)} status={window.statusUtilizacion(r.porcentajeUtilizacion)} />
            <Metric label="Permanencia" value={conUnidad(r.tiempoPermanencia, 1, "min")} sub={`máximo ${r.tiempoMaxMaterial} min`} status={window.statusPermanencia(r.tiempoPermanencia, r.tiempoMaxMaterial)} />
            <Metric label="Relación L/D" value={fmt(r.ratioLD)} status={window.statusRatioLD(r.ratioLD)} />
            <Metric label="Cierre / tonelaje" value={fmtPct(r.relacionTonelaje)} sub={r.fuerzaCierreNecesaria != null ? `${r.fuerzaCierreNecesaria.toFixed(0)} de ${m.tonelaje} t` : null} status={window.statusTonelaje(r.relacionTonelaje)} />
            <Metric label="Dosis real" value={`${fmt(r.cm3DosisReal)} cm³`} />
          </div>
          <div className="facts">
            <div><span>Dosis máxima</span><b>{fmt(r.dosisMaxCm3)} cm³</b></div>
            <div><span>Gramos máximos</span><b>{fmt(r.gramosDosisMax)} g</b></div>
            <div><span>Carrera real</span><b>{fmt(r.carreraReal)} mm</b></div>
            <div><span>Gramos reales</span><b>{fmt(r.gramosDosisReal)} g</b></div>
          </div>
        </>
      )}
    </section>
  );
}

function Metric({ label, value, status, sub }) {
  return (
    <div className="metric">
      <div className="lbl">{label}</div>
      <div className={`val${status ? ` st-${status}` : ""}`}>{status && <Dot status={status} />}{value}</div>
      {sub && <div className="sub">{sub}</div>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// ESTADO VACÍO
// ═══════════════════════════════════════════════════════════════
function EmptyState() {
  return (
    <div className="empty">
      <h2>Faltan los datos de la pieza</h2>
      <p>Completa el formulario de la izquierda y aparecerán aquí las máquinas de la sala ordenadas por ajuste.</p>
      <ol>
        <li>Elige planta y sala.</li>
        <li>Indica material, volumen, ancho, largo y cavidades.</li>
        <li>Añade el tiempo de ciclo, o usa el estimado.</li>
      </ol>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// COMPARATIVA
// ═══════════════════════════════════════════════════════════════
function ComparisonPanel({ compared, toggleCompare }) {
  if (!compared.length) return null;
  const rows = [
    { l: "Utilización", f: r => r.mode === "2K"
        ? [val2K(r.resPrincipal?.porcentajeUtilizacion, r.resSecundario?.porcentajeUtilizacion, fmtPct), worstStatus(window.statusUtilizacion(r.resPrincipal?.porcentajeUtilizacion), window.statusUtilizacion(r.resSecundario?.porcentajeUtilizacion))]
        : [fmtPct(r.porcentajeUtilizacion), window.statusUtilizacion(r.porcentajeUtilizacion)] },
    { l: "Permanencia", f: r => r.mode === "2K"
        ? [val2K(r.resPrincipal?.tiempoPermanencia, r.resSecundario?.tiempoPermanencia, v => `${fmt(v, 1)} min`), worstStatus(window.statusPermanencia(r.resPrincipal?.tiempoPermanencia, r.resPrincipal?.tiempoMaxMaterial), window.statusPermanencia(r.resSecundario?.tiempoPermanencia, r.resSecundario?.tiempoMaxMaterial))]
        : [conUnidad(r.tiempoPermanencia, 1, "min"), window.statusPermanencia(r.tiempoPermanencia, r.tiempoMaxMaterial)] },
    { l: "L/D", f: r => r.mode === "2K"
        ? [val2K(r.resPrincipal?.ratioLD, r.resSecundario?.ratioLD, v => fmt(v)), worstStatus(window.statusRatioLD(r.resPrincipal?.ratioLD), window.statusRatioLD(r.resSecundario?.ratioLD))]
        : [fmt(r.ratioLD), window.statusRatioLD(r.ratioLD)] },
    { l: "Cierre / tonelaje", f: r => [fmtPct(r.relacionTonelaje), window.statusTonelaje(r.relacionTonelaje)] },
  ];
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Comparativa</h2>
        <span className="aside">{compared.length} de 2 máquinas</span>
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th></th>
              {compared.map(item => (
                <th key={item.maquina.maquina}>
                  <span className="m-name" style={{ color: "var(--ink)" }}>{item.maquina.maquina}</span>
                  <span className="m-sub" style={{ display: "block", fontWeight: 400 }}>{item.maquina.marca}, {item.maquina.tonelaje} t</span>
                  <button className="btn-link" onClick={() => toggleCompare(item.maquina.maquina)}>Quitar</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.l}>
                <td style={{ color: "var(--ink-2)" }}>{row.l}</td>
                {compared.map(item => {
                  const [v, st] = row.f(item.res);
                  return <td key={item.maquina.maquina}><StatusCell status={st}>{v}</StatusCell></td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
// TABLA DE MÁQUINAS
// ═══════════════════════════════════════════════════════════════
function MachineTable({ sorted, compareIds, toggleCompare, activeTab, setActiveTab, expandedId, setExpandedId, onSelectMachine, selectedMachineName, recomendadaName, onVerFicha }) {
  const nGood = sorted.filter(x => x.score > 50).length;
  const display = activeTab === "all" ? sorted : sorted.filter(x => x.score > 50);

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Máquinas de la sala</h2>
        <div className="tabs-inline">
          <button aria-pressed={activeTab === "all"} onClick={() => setActiveTab("all")}>Todas ({sorted.length})</button>
          <button aria-pressed={activeTab === "good"} onClick={() => setActiveTab("good")}>Buen ajuste ({nGood})</button>
        </div>
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Ajuste</th>
              <th>Máquina</th>
              <th>Utilización</th>
              <th>Permanencia</th>
              <th>L/D</th>
              <th>Cierre / ton.</th>
              <th className="num">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {display.map(item => {
              const r = item.res, m = item.maquina;
              const isCompared = compareIds.includes(m.maquina);
              const is2K = r.mode === "2K";
              const isExpanded = expandedId === m.maquina;
              const isSelected = selectedMachineName === m.maquina;
              const pct = scoreToPct(item.score);
              const utilSt = is2K ? worstStatus(window.statusUtilizacion(r.resPrincipal?.porcentajeUtilizacion), window.statusUtilizacion(r.resSecundario?.porcentajeUtilizacion)) : window.statusUtilizacion(r.porcentajeUtilizacion);
              const permSt = is2K ? worstStatus(window.statusPermanencia(r.resPrincipal?.tiempoPermanencia, r.resPrincipal?.tiempoMaxMaterial), window.statusPermanencia(r.resSecundario?.tiempoPermanencia, r.resSecundario?.tiempoMaxMaterial)) : window.statusPermanencia(r.tiempoPermanencia, r.tiempoMaxMaterial);
              const ldSt = is2K ? worstStatus(window.statusRatioLD(r.resPrincipal?.ratioLD), window.statusRatioLD(r.resSecundario?.ratioLD)) : window.statusRatioLD(r.ratioLD);
              const tonSt = window.statusTonelaje(r.relacionTonelaje);
              const utilVal = is2K ? val2K(r.resPrincipal?.porcentajeUtilizacion, r.resSecundario?.porcentajeUtilizacion, fmtPct) : fmtPct(r.porcentajeUtilizacion);
              const permVal = is2K ? val2K(r.resPrincipal?.tiempoPermanencia, r.resSecundario?.tiempoPermanencia, v => `${fmt(v, 1)} min`) : conUnidad(r.tiempoPermanencia, 1, "min");
              const ldVal = is2K ? val2K(r.resPrincipal?.ratioLD, r.resSecundario?.ratioLD, v => fmt(v)) : fmt(r.ratioLD);

              return (
                <React.Fragment key={m.maquina}>
                  <tr className={`clickable${isSelected ? " is-selected" : ""}`} onClick={() => setExpandedId(isExpanded ? null : m.maquina)} aria-expanded={isExpanded}>
                    <td>
                      <span className="score">{pct}</span>
                      <span className="score-bar"><i style={{ width: `${pct}%` }} /></span>
                    </td>
                    <td>
                      <div className="m-name">{m.maquina}{m.maquina === recomendadaName && <span className="tag">Recomendada</span>}</div>
                      <div className="m-sub">{m.marca}, {m.tonelaje} t, Ø{m.diametroHusillo}{is2K ? ` + Ø${m.diametroHusilloSecundario}` : ""} mm</div>
                    </td>
                    <td><StatusCell status={utilSt}>{utilVal}</StatusCell></td>
                    <td><StatusCell status={permSt}>{permVal}</StatusCell></td>
                    <td><StatusCell status={ldSt}>{ldVal}</StatusCell></td>
                    <td><StatusCell status={tonSt}>{fmtPct(r.relacionTonelaje)}</StatusCell></td>
                    <td className="num" onClick={e => e.stopPropagation()}>
                      <div style={{ display: "inline-flex", gap: 6 }}>
                        <button className="btn btn-sm" aria-pressed={isCompared} onClick={() => toggleCompare(m.maquina)}>
                          {isCompared ? "Quitar" : "Comparar"}
                        </button>
                        <button className="btn btn-sm" disabled={isSelected} onClick={() => onSelectMachine(item)} title="Muestra esta máquina arriba y la usa en el informe PDF">
                          {isSelected ? "Seleccionada" : "Seleccionar"}
                        </button>
                        {m.fichaNumero && onVerFicha && (
                          <button className="btn btn-sm" onClick={() => onVerFicha(m.fichaNumero)}>Ficha</button>
                        )}
                      </div>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr className="detail">
                      <td></td>
                      <td colSpan={6}>
                        <div className="facts" style={{ background: "none", border: 0, padding: 0 }}>
                          <div><span>Dosis máxima</span><b>{is2K ? val2K(r.resPrincipal?.dosisMaxCm3, r.resSecundario?.dosisMaxCm3, v => `${fmt(v)} cm³`) : `${fmt(r.dosisMaxCm3)} cm³`}</b></div>
                          <div><span>Gramos máximos</span><b>{is2K ? val2K(r.resPrincipal?.gramosDosisMax, r.resSecundario?.gramosDosisMax, v => `${fmt(v)} g`) : `${fmt(r.gramosDosisMax)} g`}</b></div>
                          <div><span>Carrera real</span><b>{is2K ? val2K(r.resPrincipal?.carreraReal, r.resSecundario?.carreraReal, v => `${fmt(v)} mm`) : `${fmt(r.carreraReal)} mm`}</b></div>
                          <div><span>Gramos reales</span><b>{is2K ? val2K(r.resPrincipal?.gramosDosisReal, r.resSecundario?.gramosDosisReal, v => `${fmt(v)} g`) : `${fmt(r.gramosDosisReal)} g`}</b></div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
// TABLA 2K (husillo principal / secundario)
// ═══════════════════════════════════════════════════════════════
function Hero2KTable({ top, s }) {
  const r = top.res, m = top.maquina;
  const P = r.resPrincipal, S_ = r.resSecundario;
  const stTon = window.statusTonelaje(r.relacionTonelaje);
  const matP = r.componentePrincipal === 1 ? s.materialNombre : s.materialNombre2;
  const matS = r.componenteSecundario === 1 ? s.materialNombre : s.materialNombre2;
  const volP = r.componentePrincipal === 1 ? s.c1.volumenN : s.c2.volumenN;
  const volS = r.componenteSecundario === 1 ? s.c1.volumenN : s.c2.volumenN;

  const rows = [
    { l: "Material", p: matP, s: matS },
    { l: "Volumen", p: volP > 0 ? `${fmt(volP)} cm³` : "—", s: volS > 0 ? `${fmt(volS)} cm³` : "—" },
    { l: "Utilización", p: fmtPct(P?.porcentajeUtilizacion), ps: window.statusUtilizacion(P?.porcentajeUtilizacion), s: fmtPct(S_?.porcentajeUtilizacion), ss: window.statusUtilizacion(S_?.porcentajeUtilizacion) },
    { l: "Permanencia", p: P?.tiempoPermanencia != null ? `${fmt(P.tiempoPermanencia, 1)} min (máx. ${P.tiempoMaxMaterial})` : "—", ps: window.statusPermanencia(P?.tiempoPermanencia, P?.tiempoMaxMaterial), s: S_?.tiempoPermanencia != null ? `${fmt(S_.tiempoPermanencia, 1)} min (máx. ${S_.tiempoMaxMaterial})` : "—", ss: window.statusPermanencia(S_?.tiempoPermanencia, S_?.tiempoMaxMaterial) },
    { l: "L/D", p: fmt(P?.ratioLD), ps: window.statusRatioLD(P?.ratioLD), s: fmt(S_?.ratioLD), ss: window.statusRatioLD(S_?.ratioLD) },
    { l: "Dosis real", p: P?.cm3DosisReal != null ? `${fmt(P.cm3DosisReal)} cm³` : "—", s: S_?.cm3DosisReal != null ? `${fmt(S_.cm3DosisReal)} cm³` : "—" },
  ];

  return (
    <div>
      <table className="data">
        <thead>
          <tr>
            <th></th>
            <th>Husillo principal <span style={{ fontWeight: 400, color: "var(--ink-3)" }}>Ø{m.diametroHusillo} mm, {m.dosisMaxHusillo} mm</span></th>
            <th>Husillo secundario <span style={{ fontWeight: 400, color: "var(--ink-3)" }}>Ø{m.diametroHusilloSecundario} mm, {m.dosisMaxHusilloSecundario} mm</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.l}>
              <td style={{ color: "var(--ink-2)" }}>{row.l}</td>
              <td>{row.ps ? <StatusCell status={row.ps}>{row.p}</StatusCell> : row.p}</td>
              <td>{row.ss ? <StatusCell status={row.ss}>{row.s}</StatusCell> : row.s}</td>
            </tr>
          ))}
          <tr>
            <td style={{ color: "var(--ink-2)" }}>Cierre combinado</td>
            <td colSpan={2}>
              <StatusCell status={stTon}>{fmtPct(r.relacionTonelaje)}</StatusCell>
              <span className="hint" style={{ marginLeft: 8 }}>
                {r.fuerzaCierreNecesaria != null ? r.fuerzaCierreNecesaria.toFixed(0) : "—"} t necesarias de {m.tonelaje} t
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

window.MatchmakerView = MatchmakerView;
