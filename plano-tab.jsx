// Pestaña de Plano: subir imagen/PDF, extraer datos vía Cloudflare Worker → Gemini.

// ─── CONFIGURACIÓN ─── el admin sustituye estas dos líneas tras desplegar el Worker
const WORKER_URL = "https://proceso-inyeccion-api.mou-osfor.workers.dev";
// ─────────────────────

function PlanoTab({ onApply, onGoToMaquina, onFoto }) {
  const [file, setFile] = React.useState(null);
  const [previewUrl, setPreviewUrl] = React.useState(null);
  const [status, setStatus] = React.useState("idle");
  const [extracted, setExtracted] = React.useState(null);
  const [errMsg, setErrMsg] = React.useState("");
  const [modelo, setModelo] = React.useState("");
  const inputRef = React.useRef();

  // Nombre legible del modelo que ha leído el plano (lo devuelve el Worker).
  const nombreModelo = (m) => {
    if (!m) return "Gemini (versión antigua del servicio)";
    if (m.startsWith("@cf/")) {
      const n = m.includes("llama-4-scout") ? "Llama 4 Scout" : m.includes("llama-3.2") ? "Llama 3.2 Vision" : m.split("/").pop();
      return `${n}, Cloudflare Workers AI (gratuito)`;
    }
    return `${m}, Google Gemini (de pago)`;
  };

  const handleFiles = async (f) => {
    if (!f) return;
    setFile(f);
    setExtracted(null);
    setErrMsg("");
    if (f.type.startsWith("image/")) {
      setPreviewUrl(URL.createObjectURL(f));
    } else {
      setPreviewUrl(null);
    }
  };

  const fileToBase64 = (f) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result.split(",")[1]);
    r.onerror = rej;
    r.readAsDataURL(f);
  });

  const extractPdfText = async (f) => {
    const buf = await f.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
    let out = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      out += content.items.map((it) => it.str).join(" ") + "\n";
    }
    return out.trim();
  };

  const renderPdfToImage = async (f) => {
    const buf = await f.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
    const page = await pdf.getPage(1);
    const baseViewport = page.getViewport({ scale: 1 });
    const maxDim = 2000;
    const scale = Math.min(maxDim / baseViewport.width, maxDim / baseViewport.height, 2.5);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    return dataUrl.split(",")[1];
  };

  const getPassword = () => {
    let p = localStorage.getItem("plano_access_password");
    if (!p) {
      p = prompt("Introduce la contraseña de acceso:");
      if (p) localStorage.setItem("plano_access_password", p);
    }
    return p;
  };

  const callWorker = async (payload) => {
    const password = getPassword();
    if (!password) throw new Error("Contraseña requerida");
    let r;
    try {
      r = await fetch(WORKER_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Access-Password": password,
        },
        body: JSON.stringify(payload),
      });
    } catch (e) {
      // El navegador bloquea la respuesta (CORS) o no hay conexión: fetch no llega a dar un estado HTTP.
      throw new Error(
        `No se pudo contactar con el servicio de lectura de planos desde ${location.origin}. ` +
        "El servicio solo acepta peticiones desde los orígenes autorizados (la web publicada en GitHub Pages). " +
        "Si estás en local, añade este origen a ALLOWED_ORIGIN en el Worker de Cloudflare; si no, revisa la conexión."
      );
    }
    if (r.status === 401) {
      localStorage.removeItem("plano_access_password");
      throw new Error("Contraseña incorrecta — vuelve a intentarlo");
    }
    const data = await r.json();
    if (!r.ok) {
      console.error("Worker error:", data);
      const detailMsg = data.detail?.error?.message || JSON.stringify(data.detail || {}).slice(0, 300);
      throw new Error(`${data.error || "Error en el servidor"} — ${detailMsg}`);
    }
    setModelo(data.model || "");
    return data.text;
  };

  const analyzar = async () => {
    if (!file) return;
    setStatus("analyzing");
    setErrMsg("");
    try {
      const materialNames = window.MATERIALES.map((m) => m.material).join(", ");
      const prompt = `Eres un experto en moldeo por inyección. Analiza este plano técnico y extrae los datos relevantes para calcular el cumplimiento de máquina.

Devuelve SOLO un JSON válido con esta estructura (usa null si un dato no aparece):
{
  "material": "nombre exacto si coincide con la lista, o null",
  "ancho_mm": numero o null,
  "largo_mm": numero o null,
  "n_cavidades": numero o null,
  "tiempo_ciclo_seg": numero o null,
  "volumen_cm3": numero o null,
  "peso_inyectada_g": numero o null,
  "notas": "string corto con observaciones"
}

Materiales disponibles: ${materialNames}.
Si el material en el plano coincide aproximadamente, usa el nombre EXACTO de la lista. Si no, deja null.
NO incluyas texto antes ni después del JSON. Solo el objeto JSON.`;

      let responseText;
      if (file.type === "application/pdf") {
        const text = await extractPdfText(file);
        if (text && text.length > 60) {
          responseText = await callWorker({ mode: "text", prompt, text });
        } else {
          const b64 = await renderPdfToImage(file);
          responseText = await callWorker({
            mode: "image",
            prompt,
            imageBase64: b64,
            mimeType: "image/jpeg",
          });
        }
      } else if (file.type.startsWith("image/")) {
        const b64 = await fileToBase64(file);
        responseText = await callWorker({
          mode: "image",
          prompt,
          imageBase64: b64,
          mimeType: file.type,
        });
      } else {
        throw new Error("Formato no soportado. Sube imagen o PDF.");
      }

      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No se encontró JSON en la respuesta");
      const data = JSON.parse(jsonMatch[0]);
      setExtracted(data);
      setStatus("ok");
    } catch (e) {
      console.error(e);
      setErrMsg(e.message || "Error al analizar el plano");
      setStatus("error");
    }
  };

  // Datos del modelo 3D (los informa Cad3DCard). La geometría manda en medidas, volumen y
  // área; el plano aporta lo que el 3D no sabe: material, cavidades, ciclo y peso.
  const [cad, setCad] = React.useState(null);
  const plano = extracted;
  const de = (k) => {
    if (cad && cad[k] != null) return { v: cad[k], src: "3D" };
    if (plano && plano[k] != null) return { v: plano[k], src: "Plano" };
    return { v: null, src: "" };
  };
  const filas = [
    ["material", "Material", ""],
    ["n_cavidades", "Cavidades", ""],
    ["tiempo_ciclo_seg", "Tiempo de ciclo", "s"],
    ["peso_inyectada_g", "Peso inyectada", "g"],
    ["volumen_cm3", "Volumen", "cm³"],
    ["ancho_mm", "Ancho", "mm"],
    ["largo_mm", "Largo", "mm"],
    ["area_proyectada_cm2", "Área proyectada", "cm²"],
  ].map(([k, label, u]) => ({ k, label, u, ...de(k) }));
  // El material del plano se traduce al de la lista del selector (p. ej. "PC/ABS" → "ABS-PC").
  const matFila = filas.find(f => f.k === "material");
  const matRaw = matFila.v;
  const matLista = window.matchMaterial(matRaw);
  if (matRaw && matLista) matFila.v = matLista;
  if (matRaw && !matLista) matFila.src = "sin equivalente";
  const hayDatos = !!(plano || cad);

  const aplicarDatos = () => {
    if (!hayDatos) return;
    const data = {};
    filas.forEach(f => { data[f.k] = f.v; });
    data.material = matLista;
    onApply(data);
  };

  return (
    <div className="page">
      <div className="page-head">
        <h1>Plano y CAD</h1>
        <p>Rellena los datos de la pieza a partir de un plano o de un modelo 3D. Revisa los valores extraídos antes de aplicarlos al selector.</p>
      </div>

      <div className="intake">
        <section className="panel">
          <div className="panel-head"><h2>Plano técnico</h2><span className="aside">PDF o imagen</span></div>
          <div className="panel-body">
            <p className="desc">Se lee con IA: material, dimensiones, cavidades, ciclo, volumen y peso cuando aparecen en el plano.</p>

            <div
              className="drop"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inputRef.current?.click(); } }}
              onDragOver={(e) => { e.preventDefault(); }}
              onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files[0]); }}
              onClick={() => inputRef.current?.click()}>
              <input ref={inputRef} type="file" accept="image/*,application/pdf" style={{ display: "none" }}
                onChange={e => handleFiles(e.target.files[0])} />
              {previewUrl ? (
                <img src={previewUrl} alt="Vista previa del plano" />
              ) : file ? (
                <>
                  <b>{file.name}</b>
                  <small>{(file.size / 1024).toFixed(0)} KB</small>
                </>
              ) : (
                <>
                  <b>Arrastra el plano aquí</b>
                  <small>o haz clic para elegir un archivo</small>
                </>
              )}
            </div>

            <button onClick={analyzar} disabled={!file || status === "analyzing"} className="btn btn-primary btn-block">
              {status === "analyzing" ? "Leyendo plano…" : "Leer plano"}
            </button>

            {status === "analyzing" && (
              <div className="progress"><span className="spinner" />Leyendo el plano con IA</div>
            )}
            {status === "error" && (
              <div className="alert">{errMsg}</div>
            )}
            {extracted && (
              <>
                <div className="extracted">
                  <DatoExtraido label="Material" value={extracted.material} />
                  <DatoExtraido label="Cavidades" value={extracted.n_cavidades} />
                  <DatoExtraido label="Ancho" value={extracted.ancho_mm} suffix="mm" />
                  <DatoExtraido label="Largo" value={extracted.largo_mm} suffix="mm" />
                  <DatoExtraido label="Tiempo de ciclo" value={extracted.tiempo_ciclo_seg} suffix="s" />
                  <DatoExtraido label="Volumen" value={extracted.volumen_cm3} suffix="cm³" />
                  <DatoExtraido label="Peso inyectada" value={extracted.peso_inyectada_g} suffix="g" />
                </div>
                {extracted.notas && <div className="note">{extracted.notas}</div>}
                <div className="note">Leído con: {nombreModelo(modelo)}</div>
              </>
            )}
          </div>
        </section>

        <window.Cad3DCard onExtracted={setCad} onFoto={onFoto} />

        <section className="panel">
          <div className="panel-head"><h2>Datos para el selector</h2></div>
          <div className="panel-body">
            {hayDatos ? (
              <>
                <p className="desc">Se combinan el plano y el modelo 3D. Si están los dos, las medidas, el volumen y el área salen del 3D.</p>
                <div className="merge">
                  {filas.map(f => (
                    <div key={f.k}>
                      <span>{f.label}</span>
                      {f.v == null
                        ? <b className="na">—</b>
                        : <b>{typeof f.v === "number" ? f.v.toLocaleString("es-ES") : f.v}{f.u ? ` ${f.u}` : ""}</b>}
                      <small>{f.src}</small>
                    </div>
                  ))}
                </div>
                {matRaw && !matLista && (
                  <div className="note">El material «{matRaw}» no está en la lista del selector. Elígelo a mano después de aplicar.</div>
                )}
                <button onClick={aplicarDatos} className="btn btn-primary btn-block">Aplicar al selector</button>
                <button onClick={onGoToMaquina} className="btn btn-block">Ir al selector sin aplicar</button>
              </>
            ) : (
              <>
                <p className="desc">Lee un plano, carga un modelo 3D o los dos. Aquí verás los datos combinados antes de pasarlos al selector.</p>
                <p className="desc">Si ya tienes los datos de la pieza, escríbelos directamente en el selector.</p>
                <button onClick={onGoToMaquina} className="btn btn-block">Ir al selector de máquina</button>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function DatoExtraido({ label, value, suffix }) {
  const empty = value == null || value === "";
  return (
    <div>
      <span>{label}</span>
      {empty ? <b className="na">no encontrado</b> : <b>{typeof value === "number" ? value.toLocaleString("es-ES") : value}{suffix ? ` ${suffix}` : ""}</b>}
    </div>
  );
}

window.PlanoTab = PlanoTab;
window.DatoExtraido = DatoExtraido;
