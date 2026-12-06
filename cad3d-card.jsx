// Tarjeta de análisis CAD 3D — soporta STL (parser propio) y STEP/IGES (vía occt-import-js).
// Lazy-load del wasm de occt-import-js solo al subir un STEP/IGES, para no inflar la carga inicial.

const OCCT_CDN = "https://cdn.jsdelivr.net/npm/occt-import-js@0.0.22";

let _occtPromise = null;
function loadOcct() {
  if (_occtPromise) return _occtPromise;
  _occtPromise = (async () => {
    await new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = `${OCCT_CDN}/dist/occt-import-js.js`;
      s.onload = resolve;
      s.onerror = () => reject(new Error("No se pudo cargar occt-import-js"));
      document.head.appendChild(s);
    });
    return await window.occtimportjs({
      locateFile: (f) => `${OCCT_CDN}/dist/${f}`,
    });
  })();
  return _occtPromise;
}

// three.js (UMD + OrbitControls clásico) — se carga solo cuando hay un modelo que mostrar.
const THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.147.0";
let _threePromise = null;
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    document.head.appendChild(s);
  });
}
function loadThree() {
  if (_threePromise) return _threePromise;
  _threePromise = (async () => {
    if (!window.THREE) await loadScript(`${THREE_CDN}/build/three.min.js`);
    if (!window.THREE.OrbitControls) await loadScript(`${THREE_CDN}/examples/js/controls/OrbitControls.js`);
    return window.THREE;
  })();
  _threePromise.catch(() => { _threePromise = null; });
  return _threePromise;
}

// Vistas: dirección desde la que mira la cámara (Z = dirección de apertura del molde,
// la misma sobre la que se calcula el área proyectada).
const VIEWS = {
  iso:    { label: "Isométrica", dir: [1, -1, 0.8] },
  planta: { label: "Planta",     dir: [0, 0, 1] },
  alzado: { label: "Alzado",     dir: [0, -1, 0] },
  perfil: { label: "Perfil",     dir: [1, 0, 0] },
};
const MAX_EDGE_TRIS = 400000; // por encima, calcular aristas es demasiado lento

function Model3DViewer({ geometry, dims, eje = "z", onFoto }) {
  const wrapRef = React.useRef(null);
  const hostRef = React.useRef(null);
  const ctx = React.useRef({});
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [view, setView] = React.useState("iso");
  const [showEdges, setShowEdges] = React.useState(true);
  const [isFull, setIsFull] = React.useState(false);
  const [fotoOk, setFotoOk] = React.useState(false);
  const ejeRef = React.useRef(eje);
  ejeRef.current = eje;

  // Montaje de la escena para la geometría actual
  React.useEffect(() => {
    if (!geometry) return;
    let disposed = false;
    setLoading(true);
    setError("");

    loadThree().then(THREE => {
      if (disposed || !hostRef.current) return;
      const host = hostRef.current;
      const w = host.clientWidth || 300, h = host.clientHeight || 260;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, w / h, 0.1, 1e6);
      camera.up.set(0, 0, 1);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x5f646b, 0.6));
      const key = new THREE.DirectionalLight(0xffffff, 0.55);
      key.position.set(1, -0.6, 1.4);
      camera.add(key);
      scene.add(camera);

      const material = new THREE.MeshStandardMaterial({
        color: 0xa3a9b0, roughness: 0.6, metalness: 0.05, side: THREE.DoubleSide,
        polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
      });
      const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x2b2e33, transparent: true, opacity: 0.55 });
      const group = new THREE.Group();
      const edgeObjs = [];
      const geoms = [];

      const addGeometry = (g) => {
        if (!g.attributes.normal) g.computeVertexNormals();
        geoms.push(g);
        group.add(new THREE.Mesh(g, material));
        const tris = g.index ? g.index.count / 3 : g.attributes.position.count / 3;
        if (tris <= MAX_EDGE_TRIS) {
          const eg = new THREE.EdgesGeometry(g, 25);
          geoms.push(eg);
          const lines = new THREE.LineSegments(eg, edgeMaterial);
          edgeObjs.push(lines);
          group.add(lines);
        }
      };

      if (geometry.flatTriangles) {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(geometry.flatTriangles, 3));
        addGeometry(g);
      }
      for (const m of geometry.meshes || []) {
        const pos = m.attributes?.position?.array;
        if (!pos) continue;
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        if (m.attributes.normal?.array) g.setAttribute("normal", new THREE.Float32BufferAttribute(m.attributes.normal.array, 3));
        if (m.index?.array) g.setIndex(Array.from(m.index.array));
        addGeometry(g);
      }
      scene.add(group);

      // Centrar en el origen
      const box = new THREE.Box3().setFromObject(group);
      const center = box.getCenter(new THREE.Vector3());
      group.position.sub(center);
      const radius = box.getBoundingSphere(new THREE.Sphere()).radius || 1;

      const controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.12;
      controls.minDistance = radius * 0.3;
      controls.maxDistance = radius * 20;

      const applyView = (key) => {
        // Planta = mirar según la dirección de apertura elegida
        const plantaDir = { z: [0, 0, 1], y: [0, -1, 0], x: [1, 0, 0] }[ejeRef.current];
        const d = new THREE.Vector3(...(key === "planta" ? plantaDir : VIEWS[key].dir)).normalize();
        // Vector "arriba" de la pantalla: perpendicular a la dirección de mirada
        if (key === "planta" && ejeRef.current === "z") camera.up.set(0, 1, 0);
        else camera.up.set(0, 0, 1);
        // Encuadre: el ángulo limitante es el menor entre el vertical y el horizontal
        const vFov = camera.fov * Math.PI / 180;
        const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
        const dist = radius / Math.sin(Math.min(vFov, hFov) / 2) * 1.02;
        camera.position.copy(d.multiplyScalar(dist));
        camera.near = dist / 100;
        camera.far = dist * 100;
        camera.updateProjectionMatrix();
        controls.target.set(0, 0, 0);
        controls.update();
      };
      applyView("iso");

      let raf = 0;
      const loop = () => { raf = requestAnimationFrame(loop); controls.update(); renderer.render(scene, camera); };
      loop();

      const ro = new ResizeObserver(() => {
        const W = host.clientWidth, H = host.clientHeight;
        if (!W || !H) return;
        renderer.setSize(W, H);
        camera.aspect = W / H;
        camera.updateProjectionMatrix();
      });
      ro.observe(host);

      ctx.current = {
        applyView,
        setEdges: (v) => edgeObjs.forEach(o => { o.visible = v; }),
        hasEdges: edgeObjs.length > 0,
        // Vista actual como JPEG sobre fondo blanco (para el informe)
        capture: () => {
          renderer.render(scene, camera);
          const src = renderer.domElement;
          const c = document.createElement("canvas");
          c.width = src.width; c.height = src.height;
          const g = c.getContext("2d");
          g.fillStyle = "#ffffff"; g.fillRect(0, 0, c.width, c.height);
          g.drawImage(src, 0, 0);
          return c.toDataURL("image/jpeg", 0.9);
        },
        dispose: () => {
          cancelAnimationFrame(raf);
          ro.disconnect();
          controls.dispose();
          geoms.forEach(g => g.dispose());
          material.dispose();
          edgeMaterial.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        },
      };
      setView("iso");
      setShowEdges(true);
      setLoading(false);
    }).catch(e => {
      if (!disposed) { setError(e.message || "No se pudo iniciar el visor 3D"); setLoading(false); }
    });

    return () => {
      disposed = true;
      ctx.current.dispose?.();
      ctx.current = {};
    };
  }, [geometry]);

  // Al cambiar la apertura, mostrar la planta según el nuevo eje
  React.useEffect(() => {
    if (!ctx.current.applyView) return;
    setView("planta");
    ctx.current.applyView("planta");
  }, [eje]);

  React.useEffect(() => {
    const onFs = () => setIsFull(document.fullscreenElement === wrapRef.current);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const pickView = (k) => { setView(k); ctx.current.applyView?.(k); };
  const toggleEdges = () => { const v = !showEdges; setShowEdges(v); ctx.current.setEdges?.(v); };
  const usarComoFoto = () => {
    const img = ctx.current.capture?.();
    if (!img || !onFoto) return;
    onFoto(img);
    setFotoOk(true);
    setTimeout(() => setFotoOk(false), 2500);
  };
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else wrapRef.current?.requestFullscreen?.();
  };

  return (
    <div className={`viewer${isFull ? " is-full" : ""}`} ref={wrapRef}>
      <div className="viewer-bar">
        <div className="seg" role="group" aria-label="Vista">
          {Object.entries(VIEWS).map(([k, v]) => (
            <button key={k} aria-pressed={view === k} onClick={() => pickView(k)} disabled={loading || !!error}>{v.label}</button>
          ))}
        </div>
        <button className="btn btn-sm" aria-pressed={showEdges} onClick={toggleEdges} disabled={loading || !!error || !ctx.current.hasEdges}>
          {showEdges ? "Ocultar aristas" : "Mostrar aristas"}
        </button>
        {onFoto && (
          <button className="btn btn-sm" onClick={usarComoFoto} disabled={loading || !!error} title="Guarda la vista actual como foto de la pieza en el informe PDF">
            {fotoOk ? "Foto guardada" : "Usar como foto del informe"}
          </button>
        )}
        <button className="btn btn-sm" onClick={toggleFull} disabled={loading || !!error}>
          {isFull ? "Salir de pantalla completa" : "Pantalla completa"}
        </button>
      </div>
      <div className="viewer-stage" ref={hostRef}>
        {loading && !error && <div className="viewer-msg"><span className="spinner" />Preparando visor</div>}
        {error && <div className="viewer-msg alert">{error}</div>}
        {dims && !error && <div className="viewer-dims">{dims}</div>}
      </div>
      <div className="note">Arrastra para girar, rueda para acercar, botón derecho para desplazar. La planta mira según el eje de apertura.</div>
    </div>
  );
}

async function parseSTL(file) {
  const buf = await file.arrayBuffer();
  const view = new DataView(buf);
  const decoder = new TextDecoder();
  const triCountIfBinary = buf.byteLength >= 84 ? view.getUint32(80, true) : 0;
  const expectedBinarySize = 84 + triCountIfBinary * 50;
  if (buf.byteLength === expectedBinarySize && triCountIfBinary > 0) {
    const tris = new Float32Array(triCountIfBinary * 9);
    let off = 84;
    for (let i = 0; i < triCountIfBinary; i++) {
      off += 12; // skip normal
      for (let j = 0; j < 9; j++) {
        tris[i * 9 + j] = view.getFloat32(off, true);
        off += 4;
      }
      off += 2; // attribute byte count
    }
    return tris;
  }
  // ASCII STL fallback
  const text = decoder.decode(buf);
  const verts = [];
  const re = /vertex\s+(-?\d+\.?\d*(?:[eE][-+]?\d+)?)\s+(-?\d+\.?\d*(?:[eE][-+]?\d+)?)\s+(-?\d+\.?\d*(?:[eE][-+]?\d+)?)/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    verts.push(parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3]));
  }
  if (verts.length === 0) throw new Error("STL no reconocido o vacío");
  return new Float32Array(verts);
}

function computeStats({ flatTriangles, meshes }) {
  let volume = 0;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  let triCount = 0;

  const tri = (a, b, c, d, e, f, g, h, i) => {
    volume += (a * (e * i - h * f) - d * (b * i - h * c) + g * (b * f - e * c)) / 6;
    if (a < minX) minX = a; if (a > maxX) maxX = a;
    if (b < minY) minY = b; if (b > maxY) maxY = b;
    if (c < minZ) minZ = c; if (c > maxZ) maxZ = c;
    if (d < minX) minX = d; if (d > maxX) maxX = d;
    if (e < minY) minY = e; if (e > maxY) maxY = e;
    if (f < minZ) minZ = f; if (f > maxZ) maxZ = f;
    if (g < minX) minX = g; if (g > maxX) maxX = g;
    if (h < minY) minY = h; if (h > maxY) maxY = h;
    if (i < minZ) minZ = i; if (i > maxZ) maxZ = i;
    triCount++;
  };

  if (flatTriangles) {
    for (let k = 0; k < flatTriangles.length; k += 9) {
      tri(
        flatTriangles[k],   flatTriangles[k+1], flatTriangles[k+2],
        flatTriangles[k+3], flatTriangles[k+4], flatTriangles[k+5],
        flatTriangles[k+6], flatTriangles[k+7], flatTriangles[k+8],
      );
    }
  }
  if (meshes) {
    for (const mesh of meshes) {
      const pos = mesh.attributes?.position?.array;
      if (!pos) continue;
      const idx = mesh.index?.array;
      if (idx) {
        for (let k = 0; k < idx.length; k += 3) {
          const a = idx[k] * 3, b = idx[k+1] * 3, c = idx[k+2] * 3;
          tri(
            pos[a], pos[a+1], pos[a+2],
            pos[b], pos[b+1], pos[b+2],
            pos[c], pos[c+1], pos[c+2],
          );
        }
      } else {
        for (let k = 0; k < pos.length; k += 9) {
          tri(
            pos[k],   pos[k+1], pos[k+2],
            pos[k+3], pos[k+4], pos[k+5],
            pos[k+6], pos[k+7], pos[k+8],
          );
        }
      }
    }
  }
  return {
    volume_mm3: Math.abs(volume),
    width: maxX - minX,
    length: maxY - minY,
    height: maxZ - minZ,
    minX, minY, minZ, maxX, maxY, maxZ,
    triCount,
  };
}

// Ejes de apertura del molde: índices de las coordenadas del plano de proyección (u, v)
// y del eje de apertura (w). Z → plano XY, Y → plano XZ, X → plano YZ.
const EJES = {
  z: { u: 0, v: 1, w: 2, label: "Z" },
  y: { u: 0, v: 2, w: 1, label: "Y" },
  x: { u: 1, v: 2, w: 0, label: "X" },
};

// Área proyectada real (mm²) sobre el plano perpendicular a la apertura, por rasterización
// de la malla. A diferencia de ancho×largo (el rectángulo que envuelve la pieza), esto respeta
// huecos: una pieza en forma de marco no "rellena" el hueco central porque ningún
// triángulo cae ahí, así que esas celdas de la rejilla quedan sin marcar.
function computeProjectedAreaMm2({ flatTriangles, meshes }, stats, eje = "z") {
  const { u, v } = EJES[eje];
  const mins = [stats.minX, stats.minY, stats.minZ], maxs = [stats.maxX, stats.maxY, stats.maxZ];
  const minX = mins[u], maxX = maxs[u], minY = mins[v], maxY = maxs[v];
  const spanX = maxX - minX, spanY = maxY - minY;
  if (!(spanX > 0) || !(spanY > 0)) return 0;

  // Resolución de rejilla: ~300 celdas en el lado más largo, con tope de rendimiento.
  const targetCells = 300;
  const cell = Math.max(spanX, spanY) / targetCells;
  const gridW = Math.min(600, Math.max(20, Math.ceil(spanX / cell)));
  const gridH = Math.min(600, Math.max(20, Math.ceil(spanY / cell)));
  const cellW = spanX / gridW, cellH = spanY / gridH;
  const occupied = new Uint8Array(gridW * gridH);

  const markTriangle = (ax, ay, bx, by, cx, cy) => {
    const minCx = Math.max(0, Math.floor((Math.min(ax, bx, cx) - minX) / cellW));
    const maxCx = Math.min(gridW - 1, Math.floor((Math.max(ax, bx, cx) - minX) / cellW));
    const minCy = Math.max(0, Math.floor((Math.min(ay, by, cy) - minY) / cellH));
    const maxCy = Math.min(gridH - 1, Math.floor((Math.max(ay, by, cy) - minY) / cellH));
    const d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (d === 0) return; // triángulo degenerado (visto de canto)
    for (let gy = minCy; gy <= maxCy; gy++) {
      const py = minY + (gy + 0.5) * cellH;
      for (let gx = minCx; gx <= maxCx; gx++) {
        const idx = gy * gridW + gx;
        if (occupied[idx]) continue;
        const px = minX + (gx + 0.5) * cellW;
        // Test punto-en-triángulo por signo de las coordenadas baricéntricas.
        const w1 = ((bx - ax) * (py - ay) - (by - ay) * (px - ax)) / d;
        const w2 = ((cx - bx) * (py - by) - (cy - by) * (px - bx)) / d;
        const w3 = ((ax - cx) * (py - cy) - (ay - cy) * (px - cx)) / d;
        if ((w1 >= 0 && w2 >= 0 && w3 >= 0) || (w1 <= 0 && w2 <= 0 && w3 <= 0)) {
          occupied[idx] = 1;
        }
      }
    }
  };
  // a, b, c: offsets del primer componente de cada vértice dentro de arr
  const tri = (arr, a, b, c) => markTriangle(arr[a + u], arr[a + v], arr[b + u], arr[b + v], arr[c + u], arr[c + v]);

  if (flatTriangles) {
    for (let k = 0; k < flatTriangles.length; k += 9) tri(flatTriangles, k, k + 3, k + 6);
  }
  if (meshes) {
    for (const mesh of meshes) {
      const pos = mesh.attributes?.position?.array;
      if (!pos) continue;
      const idx = mesh.index?.array;
      if (idx) {
        for (let k = 0; k < idx.length; k += 3) tri(pos, idx[k] * 3, idx[k + 1] * 3, idx[k + 2] * 3);
      } else {
        for (let k = 0; k < pos.length; k += 9) tri(pos, k, k + 3, k + 6);
      }
    }
  }

  let count = 0;
  for (let i = 0; i < occupied.length; i++) count += occupied[i];
  return count * cellW * cellH;
}

function Cad3DCard({ onExtracted, onFoto }) {
  const [file, setFile] = React.useState(null);
  const [status, setStatus] = React.useState("idle");
  const [extracted, setExtracted] = React.useState(null);
  const [errMsg, setErrMsg] = React.useState("");
  const [progressMsg, setProgressMsg] = React.useState("");
  const [geometry, setGeometry] = React.useState(null);
  const [base, setBase] = React.useState(null);   // { stats, notas } del modelo cargado
  const [eje, setEje] = React.useState("z");       // dirección de apertura del molde
  const inputRef = React.useRef();

  const handleFile = (f) => {
    if (!f) return;
    setFile(f);
    setExtracted(null);
    setGeometry(null);
    setBase(null);
    setEje("z");
    setErrMsg("");
    analyze(f);
  };

  const analyze = async (file) => {
    if (!file) return;
    setStatus("analyzing");
    setErrMsg("");
    try {
      const ext = file.name.split(".").pop().toLowerCase();
      let stats, geometry;
      if (ext === "stl") {
        setProgressMsg("Leyendo STL…");
        const tris = await parseSTL(file);
        geometry = { flatTriangles: tris };
        stats = computeStats(geometry);
      } else if (["step", "stp", "iges", "igs"].includes(ext)) {
        setProgressMsg(`Cargando motor CAD (primera vez ~10 MB)…`);
        const occt = await loadOcct();
        setProgressMsg(`Procesando ${ext.toUpperCase()}…`);
        const buf = new Uint8Array(await file.arrayBuffer());
        const isStep = ext === "step" || ext === "stp";
        const result = isStep ? occt.ReadStepFile(buf, null) : occt.ReadIgesFile(buf, null);
        if (!result.success) throw new Error(`No se pudo leer el ${ext.toUpperCase()}`);
        geometry = { meshes: result.meshes };
        stats = computeStats(geometry);
        stats.solidos = result.meshes.length;
      } else {
        throw new Error(`Formato no soportado: .${ext}. Sube STL, STEP o IGES.`);
      }

      const ext_ = file.name.split(".").pop().toUpperCase();
      setBase({
        stats,
        notas: `${ext_}${stats.solidos ? `, ${stats.solidos} sólido(s)` : ""}, ${stats.triCount.toLocaleString("es-ES")} triángulos`,
      });
      setGeometry(geometry);
      setStatus("ok");
    } catch (e) {
      console.error(e);
      setErrMsg(e.message || "Error al analizar CAD 3D");
      setStatus("error");
    } finally {
      setProgressMsg("");
    }
  };

  // Datos extraídos según la dirección de apertura elegida: el área se proyecta sobre el
  // plano perpendicular a ella, y ancho/largo son las medidas en ese plano.
  React.useEffect(() => {
    if (!geometry || !base) return;
    const st = base.stats;
    const span = [st.maxX - st.minX, st.maxY - st.minY, st.maxZ - st.minZ];
    const { u, v, w } = EJES[eje];
    const areaMm2 = computeProjectedAreaMm2(geometry, st, eje);
    setExtracted({
      volumen_cm3: +(st.volume_mm3 / 1000).toFixed(2),
      ancho_mm: +span[u].toFixed(1),
      largo_mm: +span[v].toFixed(1),
      alto_mm: +span[w].toFixed(1),
      area_proyectada_cm2: +(areaMm2 / 100).toFixed(2),
      notas: base.notas,
    });
  }, [geometry, base, eje]);

  // Se informa al contenedor, que combina estos datos con los del plano.
  React.useEffect(() => { onExtracted && onExtracted(extracted); }, [extracted]);

  return (
    <section className="panel">
      <div className="panel-head"><h2>Modelo 3D</h2><span className="aside">STL, STEP o IGES</span></div>
      <div className="panel-body">
        <p className="desc">Se calcula el volumen, las dimensiones y el área proyectada real a partir de la geometría.</p>

        <div
          className="drop"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inputRef.current?.click(); } }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
          onClick={() => inputRef.current?.click()}>
          <input ref={inputRef} type="file" accept=".stl,.step,.stp,.iges,.igs"
            style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />
          {file ? (
            <>
              <b>{file.name}</b>
              <small>{(file.size / 1024).toFixed(0)} KB</small>
            </>
          ) : (
            <>
              <b>Arrastra el modelo aquí</b>
              <small>o haz clic para elegir un archivo. Se analiza y se muestra al momento.</small>
            </>
          )}
        </div>

        {status === "analyzing" && (
          <div className="progress"><span className="spinner" />{progressMsg || "Procesando"}</div>
        )}
        {status === "error" && (
          <div className="alert">{errMsg}</div>
        )}
        {geometry && (
          <div className="field">
            <span>Apertura del molde <small>eje del archivo</small></span>
            <div className="seg" role="group" aria-label="Dirección de apertura del molde">
              {["x", "y", "z"].map(k => (
                <button key={k} aria-pressed={eje === k} onClick={() => setEje(k)}>{EJES[k].label}</button>
              ))}
            </div>
          </div>
        )}
        {geometry && extracted && (
          <Model3DViewer
            geometry={geometry}
            eje={eje}
            onFoto={onFoto}
            dims={`${extracted.ancho_mm.toLocaleString("es-ES")} × ${extracted.largo_mm.toLocaleString("es-ES")} × ${extracted.alto_mm.toLocaleString("es-ES")} mm`} />
        )}
        {extracted && (
          <>
            <div className="extracted">
              <window.DatoExtraido label="Volumen" value={extracted.volumen_cm3} suffix="cm³" />
              <window.DatoExtraido label="Área proyectada" value={extracted.area_proyectada_cm2} suffix="cm²" />
              <window.DatoExtraido label="Ancho" value={extracted.ancho_mm} suffix="mm" />
              <window.DatoExtraido label="Largo" value={extracted.largo_mm} suffix="mm" />
              <window.DatoExtraido label="Alto" value={extracted.alto_mm} suffix="mm" />
            </div>
            <div className="note">
              El área proyectada se mide sobre el plano perpendicular al eje {EJES[eje].label}. Comprueba en la vista Planta que se ve la pieza como desde el molde: esa es el área que se usa para la fuerza de cierre.
              {extracted.notas ? ` Archivo: ${extracted.notas}.` : ""}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

window.Cad3DCard = Cad3DCard;
