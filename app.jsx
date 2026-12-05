function App() {
  const [tab, setTab] = React.useState("dashboard"); // dashboard | plano | maquina | fichas
  const s = window.useProcesoState();
  const [selectedMachineName, setSelectedMachineName] = React.useState(null);
  const [fichaObjetivo, setFichaObjetivo] = React.useState(null);

  const onVerFicha = (fichaNumero) => {
    if (!fichaNumero) return;
    setFichaObjetivo(fichaNumero);
    setTab("fichas");
  };

  // Usa s.resultados (ya incluye la máquina CLIENTE si está seleccionada)
  const filteredResults = [...s.resultados].sort((a, b) => b.score - a.score);
  const top = filteredResults[0];
  const selectedItem = selectedMachineName
    ? filteredResults.find(item => item.maquina.maquina === selectedMachineName) || top
    : top;

  const onApplyExtracted = (data) => {
    if (data.material && window.MATERIALES.find(m => m.material === data.material)) {
      s.setMaterialNombre(data.material);
    }
    if (data.ancho_mm != null) s.setAnchoPieza(String(data.ancho_mm));
    if (data.largo_mm != null) s.setLargoPieza(String(data.largo_mm));
    if (data.n_cavidades != null) s.setNCavidades(String(data.n_cavidades));
    if (data.tiempo_ciclo_seg != null) s.setTCiclo(String(data.tiempo_ciclo_seg));
    if (data.volumen_cm3 != null) s.setVolumen(String(data.volumen_cm3));
    if (data.peso_inyectada_g != null && (data.volumen_cm3 == null)) {
      s.setPesoInyectada(String(data.peso_inyectada_g));
    }
    // Área proyectada real (solo viene del CAD 3D): sustituye a ancho×largo en la fuerza
    // de cierre. Se limpia si se aplica un análisis sin este dato (p.ej. plano 2D con IA),
    // para no dejar pegada el área de un CAD anterior.
    s.setAreaPiezaCad(data.area_proyectada_cm2 != null ? String(data.area_proyectada_cm2) : "");
    setTab("maquina");
  };

  const tabBtn = (key, label) => (
    <button onClick={() => setTab(key)} aria-current={tab === key ? "page" : undefined}>{label}</button>
  );

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header className="topbar no-print">
        <button className="brand" onClick={() => setTab("dashboard")} aria-label="Ir al inicio">
          <img src="logo.png?v=wp1" alt="Walter Pack" />
          <span className="brand-name">Proceso de inyección</span>
        </button>
        <nav className="nav">
          {tabBtn("dashboard", "Inicio")}
          {tabBtn("maquina", "Selector de máquina")}
          {tabBtn("plano", "Plano y CAD")}
          {tabBtn("fichas", "Fichas técnicas")}
        </nav>
      </header>

      <main style={{ flex: 1 }} className="no-print">
        {tab === "dashboard" && <window.DashboardHome onGoToMaquina={() => setTab("maquina")} onGoToPlano={() => setTab("plano")} />}
        {/* Siempre montada (oculta) para no perder el plano y el 3D cargados al ir al selector */}
        <div style={{ display: tab === "plano" ? undefined : "none" }}>
          <window.PlanoTab onApply={onApplyExtracted} onGoToMaquina={() => setTab("maquina")} />
        </div>
        {tab === "maquina" && <window.MatchmakerView s={s} onSelectMachine={(item) => setSelectedMachineName(item.maquina.maquina)} selectedMachineName={selectedMachineName} onVerFicha={onVerFicha} />}
        {tab === "fichas" && <window.SpecsView initialNumero={fichaObjetivo} />}
      </main>

      {/* Print-only report */}
      <div id="print-report-container" style={{ display: "none" }}>
        {selectedItem && selectedItem.res.valid && selectedItem.res.valid !== false && s.pesoInyectadaN > 0 && (
          <window.PrintReport s={s} top={selectedItem} />
        )}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);