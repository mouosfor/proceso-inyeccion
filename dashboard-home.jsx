// ═══════════════════════════════════════════════════════════════
// INICIO — presentación de la herramienta y resumen del parque de máquinas
// ═══════════════════════════════════════════════════════════════

const nombrePlanta = (p) => window.plantaLabel(p);

function DashboardHome({ onGoToMaquina, onGoToPlano }) {
  const maquinas = window.INYECTORAS;

  const porPlanta = window.UBICACIONES.map(u => {
    const ms = maquinas.filter(m => m.ubicacion === u);
    const tons = ms.map(m => m.tonelaje).filter(t => t > 0);
    return {
      planta: u,
      total: ms.length,
      min: tons.length ? Math.min(...tons) : null,
      max: tons.length ? Math.max(...tons) : null,
      dosK: ms.filter(m => m.dosKa === "SI").length,
    };
  }).filter(r => r.total > 0);

  const total = porPlanta.reduce((a, r) => a + r.total, 0);
  const total2K = porPlanta.reduce((a, r) => a + r.dosK, 0);

  return (
    <div className="page">
      <section className="home-intro">
        <div>
          <h1>Qué inyectora necesita tu pieza</h1>
          <p>
            Introduce el material, el volumen y las dimensiones de la pieza. La herramienta calcula
            la fuerza de cierre, la dosis y el tiempo de permanencia, y ordena las máquinas de cada
            planta según lo bien que se ajustan.
          </p>
        </div>
        <div className="home-actions">
          <button className="btn" onClick={onGoToPlano}>Leer plano o CAD</button>
          <button className="btn btn-primary" onClick={onGoToMaquina}>Introducir datos de pieza</button>
        </div>
      </section>

      <div className="home-cols">
        <section className="panel">
          <div className="panel-head"><h2>Cómo se usa</h2></div>
          <ol className="steps">
            <li>
              <span className="k">1</span>
              <div>
                <h3>Datos de la pieza</h3>
                <p>Escríbelos en el selector, o deja que se rellenen desde un plano (PDF o imagen) o un archivo STL, STEP o IGES.</p>
              </div>
            </li>
            <li>
              <span className="k">2</span>
              <div>
                <h3>Revisa la máquina recomendada</h3>
                <p>Cada máquina se valora por utilización del husillo, permanencia del material, relación L/D y fuerza de cierre frente a su tonelaje.</p>
              </div>
            </li>
            <li>
              <span className="k">3</span>
              <div>
                <h3>Exporta el informe</h3>
                <p>Genera el PDF de cumplimiento, en español o en inglés, con la máquina que elijas.</p>
              </div>
            </li>
          </ol>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Parque de máquinas</h2>
            <span className="aside">{total} inyectoras, {total2K} bimaterial</span>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Planta</th>
                  <th className="num">Máquinas</th>
                  <th className="num">Tonelaje</th>
                  <th className="num">2K</th>
                </tr>
              </thead>
              <tbody>
                {porPlanta.map(r => (
                  <tr key={r.planta}>
                    <td>{nombrePlanta(r.planta)}</td>
                    <td className="num">{r.total}</td>
                    <td className="num">{r.min != null ? (r.min === r.max ? `${r.min} t` : `${r.min}–${r.max} t`) : "—"}</td>
                    <td className="num">{r.dosK || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="panel-body" style={{ borderTop: "1px solid var(--rule-soft)", paddingTop: 12, paddingBottom: 12 }}>
            <span className="hint">{window.MATERIALES.length} materiales con propiedades de proceso cargadas.</span>
          </div>
        </section>
      </div>
    </div>
  );
}

window.DashboardHome = DashboardHome;
DashboardHome.displayName = "DashboardHome";
