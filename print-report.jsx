// ═══════════════════════════════════════════════════════════════
// INFORME PDF — Informe de cumplimiento de máquina (A4, una página) · ES / EN
// ═══════════════════════════════════════════════════════════════

let LOC = "es-ES";
// Formato numérico según el idioma del informe (LOC se fija al renderizar)
const fmtR = (n, dec = 2) => (n == null || !isFinite(n)) ? "—" : n.toLocaleString(LOC, { minimumFractionDigits: dec, maximumFractionDigits: dec });

const TRANS = {
  es: {
    titulo: "Informe de cumplimiento de máquina",
    sub: "Proceso de inyección",
    ref: "Ref.",
    fecha: "Fecha",
    dictamen: "Dictamen",
    veredicto: { ok: "Apta", obs: "Apta con observaciones", no: "No apta" },
    veredictoTxt: {
      ok: "La máquina cumple todos los criterios de verificación para la pieza indicada.",
      obs: "La máquina puede producir la pieza, pero hay criterios fuera del rango recomendado. Ver observaciones.",
      no: "La máquina no cumple al menos un criterio crítico. No se recomienda para esta pieza.",
    },
    tonelaje: "Tonelaje",
    s1: "Datos de partida",
    s2: "Máquina",
    s3: "Verificación",
    s4: "Observaciones",
    planta: "Planta", sala: "Sala", cliente: "Cliente",
    tipo: "Tipo de inyección", tipo1K: "1K, un material", tipo2K: "2K, bimaterial",
    material: "Material", comp1: "Componente 1", comp2: "Componente 2",
    volumen: "Volumen por cavidad", pesoIny: "Peso inyectada", pesoTotal: "Peso inyectada total",
    dimensiones: "Ancho × largo", cavidades: "Cavidades", espesor: "Espesor máximo",
    area: "Área proyectada total", ciclo: "Tiempo de ciclo", cicloEst: "estimado", piezasHora: "Producción",
    piezasHoraU: "piezas/h",
    maquina: "Máquina", marca: "Fabricante", husillo: "Husillo", husilloPpal: "Husillo principal", husilloSec: "Husillo secundario",
    carrera: "Carrera máxima", dosisMax: "Dosis máxima",
    criterio: "Criterio", valor: "Valor", referencia: "Referencia", resultado: "Resultado",
    cUtil: "Utilización del husillo", cPerm: "Tiempo de permanencia", cLD: "Relación L/D", cTon: "Fuerza de cierre",
    cDosis: "Dosis real",
    refUtil: "35–80 %", refPerm: (mx) => `≤ ${mx} min`, refLD: "1–3", refTon: "50–90 % del tonelaje",
    st: { ok: "Conforme", obs: "Revisar", no: "No conforme", na: "Sin datos" },
    desglose: "Desglose de la fuerza de cierre",
    dPieza: "Pieza", dColada: "Colada", dCorr: "Correderas", dCoef: "coeficiente de seguridad",
    de: "de",
    elaborado: "Elaborado por", revisado: "Revisado por",
    pie: "Cálculo orientativo. Validar con prueba de molde antes de liberar el proceso.",
    pagina: "Página 1 de 1",
    min: "min", s: "s",
    restoOk: (n) => n === 1 ? "El resto de criterios es conforme." : `Los otros ${n} criterios son conformes.`,
    todoOk: "Todos los criterios están dentro del rango recomendado.",
    obs: {
      util_ok: (p) => `Utilización del husillo del ${p} %, dentro del rango recomendado.`,
      util_bajo: (p) => `Utilización del husillo del ${p} %, por debajo del 35 %. El material permanece más tiempo en el cilindro; valorar una máquina con husillo menor.`,
      util_muy_bajo: (p) => `Utilización del husillo del ${p} %, muy por debajo del 35 %. La pieza es pequeña para este husillo.`,
      util_alto: (p) => `Utilización del husillo del ${p} %, por encima del 80 %. Riesgo de no completar la inyectada y de plastificación irregular.`,
      perm_ok: (p, mx) => `Permanencia de ${p} min, por debajo del máximo del material (${mx} min).`,
      perm_warn: (p, mx) => `Permanencia de ${p} min, ligeramente por encima del máximo del material (${mx} min). Vigilar degradación.`,
      perm_high: (p, mx) => `Permanencia de ${p} min, muy por encima del máximo del material (${mx} min). Riesgo de degradación térmica.`,
      perm_na: "Sin tiempo de ciclo no se puede calcular la permanencia del material.",
      ld_ok: (v) => `Relación L/D de ${v}, dentro del rango recomendado.`,
      ld_warn: (v) => `Relación L/D de ${v}, fuera del rango 1–3. La plastificación puede verse afectada.`,
      ld_high: (v) => `Relación L/D de ${v}, muy fuera del rango 1–3. Plastificación deficiente probable.`,
      ton_over: (nec, cap) => `La fuerza de cierre necesaria (${nec} t) supera el tonelaje de la máquina (${cap} t). La máquina no puede mantener el molde cerrado.`,
      ton_warn: (nec, cap, p) => `La fuerza de cierre necesaria (${nec} t) es el ${p} % del tonelaje (${cap} t). Margen escaso; riesgo de rebaba.`,
      ton_ok: (nec, cap, p) => `La fuerza de cierre necesaria (${nec} t) es el ${p} % del tonelaje (${cap} t).`,
      ton_low: (nec, cap, p) => `La fuerza de cierre necesaria (${nec} t) es solo el ${p} % del tonelaje (${cap} t). Máquina sobredimensionada en cierre.`,
      dosK: (d1, d2) => `Máquina bimaterial con dos husillos independientes (Ø${d1} mm y Ø${d2} mm). El componente de mayor volumen se asigna al husillo principal.`,
    },
  },
  en: {
    titulo: "Machine compliance report",
    sub: "Injection moulding process",
    ref: "Ref.",
    fecha: "Date",
    dictamen: "Assessment",
    veredicto: { ok: "Suitable", obs: "Suitable with remarks", no: "Not suitable" },
    veredictoTxt: {
      ok: "The machine meets every verification criterion for this part.",
      obs: "The machine can produce the part, but some criteria fall outside the recommended range. See remarks.",
      no: "The machine fails at least one critical criterion. It is not recommended for this part.",
    },
    tonelaje: "Tonnage",
    s1: "Input data",
    s2: "Machine",
    s3: "Verification",
    s4: "Remarks",
    planta: "Plant", sala: "Room", cliente: "Customer",
    tipo: "Injection type", tipo1K: "1K, single material", tipo2K: "2K, two materials",
    material: "Material", comp1: "Component 1", comp2: "Component 2",
    volumen: "Volume per cavity", pesoIny: "Shot weight", pesoTotal: "Total shot weight",
    dimensiones: "Width × length", cavidades: "Cavities", espesor: "Maximum wall thickness",
    area: "Total projected area", ciclo: "Cycle time", cicloEst: "estimated", piezasHora: "Output",
    piezasHoraU: "parts/h",
    maquina: "Machine", marca: "Manufacturer", husillo: "Screw", husilloPpal: "Main screw", husilloSec: "Secondary screw",
    carrera: "Maximum stroke", dosisMax: "Maximum shot",
    criterio: "Criterion", valor: "Value", referencia: "Reference", resultado: "Result",
    cUtil: "Screw utilisation", cPerm: "Residence time", cLD: "L/D ratio", cTon: "Clamp force",
    cDosis: "Actual shot",
    refUtil: "35–80 %", refPerm: (mx) => `≤ ${mx} min`, refLD: "1–3", refTon: "50–90 % of tonnage",
    st: { ok: "Compliant", obs: "Review", no: "Non-compliant", na: "No data" },
    desglose: "Clamp force breakdown",
    dPieza: "Part", dColada: "Runner", dCorr: "Slides", dCoef: "safety factor",
    de: "of",
    elaborado: "Prepared by", revisado: "Reviewed by",
    pie: "Indicative calculation. Validate with a mould trial before releasing the process.",
    pagina: "Page 1 of 1",
    min: "min", s: "s",
    restoOk: (n) => n === 1 ? "The remaining criterion is compliant." : `The other ${n} criteria are compliant.`,
    todoOk: "All criteria are within the recommended range.",
    obs: {
      util_ok: (p) => `Screw utilisation of ${p} %, within the recommended range.`,
      util_bajo: (p) => `Screw utilisation of ${p} %, below 35 %. Material stays longer in the barrel; consider a machine with a smaller screw.`,
      util_muy_bajo: (p) => `Screw utilisation of ${p} %, well below 35 %. The part is small for this screw.`,
      util_alto: (p) => `Screw utilisation of ${p} %, above 80 %. Risk of short shots and uneven plasticising.`,
      perm_ok: (p, mx) => `Residence time of ${p} min, below the material maximum (${mx} min).`,
      perm_warn: (p, mx) => `Residence time of ${p} min, slightly above the material maximum (${mx} min). Watch for degradation.`,
      perm_high: (p, mx) => `Residence time of ${p} min, well above the material maximum (${mx} min). Risk of thermal degradation.`,
      perm_na: "Residence time cannot be calculated without a cycle time.",
      ld_ok: (v) => `L/D ratio of ${v}, within the recommended range.`,
      ld_warn: (v) => `L/D ratio of ${v}, outside the 1–3 range. Plasticising may be affected.`,
      ld_high: (v) => `L/D ratio of ${v}, well outside the 1–3 range. Poor plasticising is likely.`,
      ton_over: (nec, cap) => `Required clamp force (${nec} t) exceeds the machine tonnage (${cap} t). The machine cannot hold the mould closed.`,
      ton_warn: (nec, cap, p) => `Required clamp force (${nec} t) is ${p} % of the tonnage (${cap} t). Narrow margin; risk of flash.`,
      ton_ok: (nec, cap, p) => `Required clamp force (${nec} t) is ${p} % of the tonnage (${cap} t).`,
      ton_low: (nec, cap, p) => `Required clamp force (${nec} t) is only ${p} % of the tonnage (${cap} t). The machine is oversized for clamping.`,
      dosK: (d1, d2) => `Two-component machine with two independent screws (Ø${d1} mm and Ø${d2} mm). The larger-volume component is assigned to the main screw.`,
    },
  },
};

// Estado del semáforo → resultado del informe, por criterio.
// Utilización < 20 % llega como "low" y se considera no conforme; en cierre, "low" es solo sobredimensionado.
const RES = {
  util: { ok: "ok", warn: "obs", low: "no", high: "no" },
  perm: { ok: "ok", warn: "obs", high: "no" },
  ld:   { ok: "ok", warn: "obs", high: "no" },
  ton:  { ok: "ok", warn: "obs", low: "obs", high: "no" },
};
const resOf = (crit, st) => RES[crit][st] || "na";

// ─── Criterios evaluados de un husillo ───
function criteriosHusillo(res, T) {
  const o = T.obs;
  const out = [];
  const u = res.porcentajeUtilizacion;
  if (u != null) {
    const p = (u * 100).toFixed(0);
    const st = window.statusUtilizacion(u);
    out.push({ key: "util", label: T.cUtil, value: pctL(u), ref: T.refUtil, res: resOf("util", st),
      text: st === "ok" ? o.util_ok(p) : st === "warn" ? o.util_bajo(p) : st === "low" ? o.util_muy_bajo(p) : o.util_alto(p) });
  }
  const perm = res.tiempoPermanencia, mx = res.tiempoMaxMaterial;
  if (perm != null && mx != null) {
    const st = window.statusPermanencia(perm, mx);
    const p = fmtR(perm, 1);
    out.push({ key: "perm", label: T.cPerm, value: `${p} ${T.min}`, ref: T.refPerm(mx), res: resOf("perm", st),
      text: st === "ok" ? o.perm_ok(p, mx) : st === "warn" ? o.perm_warn(p, mx) : o.perm_high(p, mx) });
  } else {
    out.push({ key: "perm", label: T.cPerm, value: "—", ref: mx != null ? T.refPerm(mx) : "—", res: "na", text: o.perm_na });
  }
  if (res.ratioLD != null) {
    const st = window.statusRatioLD(res.ratioLD);
    const v = fmtR(res.ratioLD);
    out.push({ key: "ld", label: T.cLD, value: v, ref: T.refLD, res: resOf("ld", st),
      text: st === "ok" ? o.ld_ok(v) : st === "warn" ? o.ld_warn(v) : o.ld_high(v) });
  }
  return out;
}

function criterioCierre(r, m, T) {
  if (r.relacionTonelaje == null) return null;
  const o = T.obs;
  const st = window.statusTonelaje(r.relacionTonelaje);
  const p = (r.relacionTonelaje * 100).toFixed(0);
  const nec = r.fuerzaCierreNecesaria != null ? r.fuerzaCierreNecesaria.toFixed(0) : "—";
  const cap = m.tonelaje;
  return {
    key: "ton", label: T.cTon, value: `${nec} t ${T.de} ${cap} t (${p} %)`, ref: T.refTon, res: resOf("ton", st),
    text: st === "high" ? o.ton_over(nec, cap) : st === "warn" ? o.ton_warn(nec, cap, p) : st === "ok" ? o.ton_ok(nec, cap, p) : o.ton_low(nec, cap, p),
  };
}

const pctL = (v) => v == null ? "—" : `${(v * 100).toLocaleString(LOC, { maximumFractionDigits: 1 })} %`;
const n2 = (v, d = 2) => (v != null && v > 0 ? v.toLocaleString(LOC, { minimumFractionDigits: d, maximumFractionDigits: d }) : "—");

// ═══════════════════════════════════════════════════════════════
function PrintReport({ s, top }) {
  if (!top || !top.res.valid) return null;
  const r = top.res;
  const m = top.maquina;
  const is2K = r.mode === "2K";
  const lang = s.idioma === "en" ? "en" : "es";
  const T = TRANS[lang];
  const loc = lang === "en" ? "en-GB" : "es-ES";
  LOC = loc;

  const now = new Date();
  const pad = (x) => String(x).padStart(2, "0");
  const ref = `PI-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
  const fecha = now.toLocaleDateString(loc, { day: "numeric", month: "long", year: "numeric" });

  // ── Criterios ──
  let grupos;
  if (is2K) {
    grupos = [
      { title: `${T.husilloPpal} (Ø${m.diametroHusillo} mm)`, rows: criteriosHusillo(r.resPrincipal || {}, T) },
      { title: `${T.husilloSec} (Ø${m.diametroHusilloSecundario} mm)`, rows: criteriosHusillo(r.resSecundario || {}, T) },
    ];
  } else {
    grupos = [{ title: null, rows: criteriosHusillo(r, T) }];
  }
  const cierre = criterioCierre(r, m, T);
  const todos = [...grupos.flatMap(g => g.rows), ...(cierre ? [cierre] : [])];
  const veredicto = todos.some(c => c.res === "no") ? "no" : todos.some(c => c.res === "obs" || c.res === "na") ? "obs" : "ok";

  // Observaciones: primero lo que no es conforme
  const orden = { no: 0, obs: 1, na: 2, ok: 3 };
  const observaciones = [...todos].filter(c => c.res !== "ok").sort((a, b) => orden[a.res] - orden[b.res]).map(c => ({ res: c.res, text: c.text }));
  const nConformes = todos.filter(c => c.res === "ok").length;
  // En 2K se repiten textos por husillo: añadir el prefijo del husillo
  if (is2K) {
    const pre = [T.husilloPpal, T.husilloSec];
    grupos.forEach((g, gi) => g.rows.filter(row => row.res !== "ok").forEach(row => {
      const ob = observaciones.find(x => x.text === row.text && !x.pref);
      if (ob) { ob.text = `${pre[gi]}: ${ob.text.charAt(0).toLowerCase()}${ob.text.slice(1)}`; ob.pref = true; }
    }));
  }

  // ── Datos de partida ──
  const esCliente = s.ubicacion === "CLIENTE";
  const ciclo = s.tCicloN > 0 ? `${n2(s.tCicloN, 1)} ${T.s}`
    : (s.tCicloEstimado ? `${n2(s.tCicloEstimado, 1)} ${T.s} (${T.cicloEst})` : "—");
  const comp = (c, nombre) => [
    [T.material, nombre],
    [T.volumen, c.volumenN ? `${n2(c.volumenN)} cm³` : "—"],
    [T.pesoIny, c.pesoInyectadaN ? `${n2(c.pesoInyectadaN)} g` : "—"],
    [T.dimensiones, c.anchoN && c.largoN ? `${n2(c.anchoN, 1)} × ${n2(c.largoN, 1)} mm` : "—"],
    [T.espesor, c.espesorN ? `${n2(c.espesorN, 1)} mm` : "—"],
  ];
  const general = [
    [esCliente ? T.cliente : T.planta, esCliente ? (s.clienteNombre || "—") : window.plantaLabel(s.ubicacion)],
    [T.sala, esCliente ? "—" : s.celula],
    [T.tipo, is2K ? T.tipo2K : T.tipo1K],
    [T.cavidades, s.nCavN || "—"],
    [T.area, s.areaPieza != null ? `${n2(s.areaPieza, 1)} cm²` : "—"],
    [T.ciclo, ciclo],
    [T.piezasHora, s.piezasHora ? `${Math.round(s.piezasHora).toLocaleString(loc)} ${T.piezasHoraU}` : "—"],
  ];

  // ── Máquina ──
  const maquina = [
    [T.maquina, String(m.maquina).split("\n").join(" ")],
    [T.marca, m.marca],
    [T.planta, window.plantaLabel(m.ubicacion)],
    [T.tonelaje, `${m.tonelaje} t`],
    ...(is2K
      ? [[T.husilloPpal, `Ø${m.diametroHusillo} × ${m.dosisMaxHusillo} mm`],
         [T.husilloSec, `Ø${m.diametroHusilloSecundario} × ${m.dosisMaxHusilloSecundario} mm`]]
      : [[T.husillo, `Ø${m.diametroHusillo} mm`],
         [T.carrera, `${m.dosisMaxHusillo} mm`],
         [T.dosisMax, `${fmtR(r.dosisMaxCm3)} cm³`],
         [T.cDosis, `${fmtR(r.cm3DosisReal)} cm³ (${fmtR(r.gramosDosisReal)} g)`]]),
  ];

  const desglose = [
    `${T.dPieza} ${n2(s.fuerzaPieza, 1)} t`,
    s.fuerzaColada > 0 ? `${T.dColada} ${n2(s.fuerzaColada, 1)} t` : null,
    s.fuerzaCorrederas > 0 ? `${T.dCorr} ${n2(s.fuerzaCorrederas, 1)} t` : null,
  ].filter(Boolean).join(" + ") + `, ${T.dCoef} ${s.coefSeguridad || "1.2"}`;

  return (
    <div id="print-report" className={`rp v-${veredicto}`} lang={lang}>
      <style>{`
        @media print {
          body { margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; background: #fff !important; }
          @page { size: A4; margin: 0; }
        }
        .rp { --ink: #1c1e21; --ink2: #555b62; --ink3: #868c93; --rule: #d5d8dc; --soft: #eceef0;
              --ok: #1f7a4a; --obs: #9a6200; --no: #b3261e; --na: #868c93; --brand: #b0152c;
              width: 210mm; min-height: 296mm; margin: 0 auto; padding: 11mm 15mm 8mm; background: #fff;
              display: flex; flex-direction: column;
              font-family: "IBM Plex Sans", system-ui, sans-serif; font-size: 9pt; line-height: 1.35; color: var(--ink);
              font-variant-numeric: tabular-nums; }
        .rp h1, .rp h2, .rp h3, .rp p { margin: 0; }
        .rp-head { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 4mm; border-bottom: 1.5pt solid var(--ink); }
        .rp-head img { height: 10mm; width: auto; display: block; }
        .rp-title { text-align: right; }
        .rp-title h1 { font-size: 14pt; font-weight: 600; }
        .rp-title .meta { font-size: 8.5pt; color: var(--ink2); margin-top: 1mm; }

        .rp-verdict { display: grid; grid-template-columns: 1fr auto; gap: 6mm; align-items: center;
                      margin-top: 4.5mm; padding: 3mm 5mm; border: 1pt solid var(--rule); border-left: 3pt solid var(--vc); }
        .v-ok  { --vc: var(--ok); }  .v-obs { --vc: var(--obs); }  .v-no { --vc: var(--no); }
        .rp-verdict .k { font-size: 8.5pt; color: var(--ink2); }
        .rp-verdict .state { font-size: 15pt; font-weight: 600; color: var(--vc); line-height: 1.2; }
        .rp-verdict .mname { font-size: 10.5pt; font-weight: 600; margin-top: 1.5mm; white-space: pre-line; }
        .rp-verdict p { color: var(--ink2); margin-top: 1mm; max-width: 120mm; }
        .rp-verdict .ton { text-align: right; }
        .rp-verdict .ton b { display: block; font-size: 22pt; font-weight: 600; line-height: 1; }
        .rp-verdict .ton b small { font-size: 10pt; font-weight: 400; color: var(--ink3); margin-left: 1mm; }

        .rp-sec { margin-top: 4.5mm; }
        .rp-sec h2 { font-size: 10.5pt; font-weight: 600; padding-bottom: 1.5mm; border-bottom: 0.75pt solid var(--rule); margin-bottom: 1mm; }
        .rp-sec h2 span { color: var(--ink3); font-weight: 400; margin-right: 2mm; }
        .rp-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 8mm; align-items: start; }
        .rp-kv { width: 100%; border-collapse: collapse; }
        .rp-kv th { text-align: left; font-weight: 400; color: var(--ink2); padding: 1mm 0; width: 44%; vertical-align: top; }
        .rp-kv td { text-align: right; font-weight: 500; padding: 1mm 0; vertical-align: top; }
        .rp-kv tr + tr th, .rp-kv tr + tr td { border-top: 0.5pt solid var(--soft); }
        .rp-kv.k2 th { width: 34%; }
        .rp-kv tr.grp th { color: var(--ink); font-weight: 600; padding-top: 2.5mm; }

        .rp-tbl { width: 100%; border-collapse: collapse; }
        .rp-tbl th { text-align: left; font-weight: 500; font-size: 8.5pt; color: var(--ink2); padding: 1.5mm 2mm; border-bottom: 0.75pt solid var(--rule); }
        .rp-tbl td { padding: 1.2mm 2mm; border-bottom: 0.5pt solid var(--soft); }
        .rp-tbl th:first-child, .rp-tbl td:first-child { padding-left: 0; }
        .rp-tbl th:last-child, .rp-tbl td:last-child { padding-right: 0; }
        .rp-tbl tr.grp td { font-weight: 600; padding-top: 2.5mm; border-bottom: 0; }
        .rp-tbl .ref { color: var(--ink2); }
        .rs { display: inline-flex; align-items: center; gap: 1.5mm; font-weight: 500; color: var(--c); }
        .rs::before { content: ""; width: 2mm; height: 2mm; border-radius: 50%; background: var(--c); }
        .r-ok { --c: var(--ok); } .r-obs { --c: var(--obs); } .r-no { --c: var(--no); } .r-na { --c: var(--na); } .r-info { --c: var(--ink3); }
        .rp-note { font-size: 8.5pt; color: var(--ink2); margin-top: 1.5mm; }

        .rp-obs { list-style: none; padding: 0; margin: 1.5mm 0 0; }
        .rp-obs li { display: grid; grid-template-columns: 4mm 1fr; padding: 0.7mm 0; color: var(--ink); }
        .rp-obs li::before { content: ""; width: 2mm; height: 2mm; border-radius: 50%; background: var(--c); margin-top: 1.6mm; }

        .rp-sign { display: grid; grid-template-columns: 1fr 1fr; gap: 8mm; margin-top: auto; padding-top: 5mm; }
        .rp-sign div { border-top: 0.75pt solid var(--ink); padding-top: 1.5mm; font-size: 8.5pt; color: var(--ink2); height: 11mm; }
        .rp-foot { display: flex; justify-content: space-between; gap: 6mm; margin-top: 2mm; padding-top: 1.5mm; border-top: 0.5pt solid var(--rule); font-size: 7.5pt; color: var(--ink3); }
      `}</style>

      <header className="rp-head">
        <img src="logo.png?v=wp1" alt="Walter Pack" />
        <div className="rp-title">
          <h1>{T.titulo}</h1>
          <div className="meta">{T.ref} {ref}</div>
          <div className="meta" style={{ marginTop: 0 }}>{fecha}</div>
        </div>
      </header>

      <section className="rp-verdict">
        <div>
          <div className="k">{T.dictamen}</div>
          <div className="state">{T.veredicto[veredicto]}</div>
          <div className="mname">{m.maquina}</div>
          <p>{T.veredictoTxt[veredicto]}</p>
        </div>
        <div className="ton">
          <div className="k">{T.tonelaje}</div>
          <b>{m.tonelaje}<small>t</small></b>
        </div>
      </section>

      <section className="rp-sec">
        <h2><span>1</span>{T.s1}</h2>
        <div className="rp-cols">
          <table className="rp-kv"><tbody>
            {general.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}
          </tbody></table>
          <table className={`rp-kv${is2K ? " k2" : ""}`}><tbody>
            {is2K ? (() => {
              const a = comp(s.c1, s.materialNombre), b = comp(s.c2, s.materialNombre2);
              return (
                <>
                  <tr><th></th><td style={{ color: "var(--ink2)", fontWeight: 400 }}>{T.comp1}</td><td style={{ color: "var(--ink2)", fontWeight: 400 }}>{T.comp2}</td></tr>
                  {a.map(([k, v], i) => <tr key={k}><th>{k}</th><td>{v}</td><td>{b[i][1]}</td></tr>)}
                  <tr><th>{T.pesoTotal}</th><td colSpan={2}>{s.pesoInyectadaN ? `${n2(s.pesoInyectadaN)} g` : "—"}</td></tr>
                </>
              );
            })() : (
              comp(s.c1, s.materialNombre).map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)
            )}
          </tbody></table>
        </div>
      </section>

      <section className="rp-sec">
        <h2><span>2</span>{T.s2}</h2>
        <div className="rp-cols">
          <table className="rp-kv"><tbody>
            {maquina.slice(0, Math.ceil(maquina.length / 2)).map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}
          </tbody></table>
          <table className="rp-kv"><tbody>
            {maquina.slice(Math.ceil(maquina.length / 2)).map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}
          </tbody></table>
        </div>
      </section>

      <section className="rp-sec">
        <h2><span>3</span>{T.s3}</h2>
        {is2K ? (
          <table className="rp-tbl">
            <thead>
              <tr>
                <th style={{ width: "26%" }}>{T.criterio}</th><th style={{ width: "18%" }}>{T.referencia}</th>
                <th>{T.husilloPpal} <span style={{ fontWeight: 400 }}>Ø{m.diametroHusillo}</span></th>
                <th>{T.husilloSec} <span style={{ fontWeight: 400 }}>Ø{m.diametroHusilloSecundario}</span></th>
              </tr>
            </thead>
            <tbody>
              {grupos[0].rows.map((c, i) => {
                const c2 = grupos[1].rows.find(x => x.key === c.key);
                const cell = (x) => x
                  ? <><span className={`rs r-${x.res}`}>{x.value}</span> <span className="ref">{T.st[x.res]}</span></>
                  : "—";
                return (
                  <tr key={c.key}>
                    <td>{c.label}</td>
                    <td className="ref">{c.key === "perm" && c2 ? `${c.ref} / ${c2.ref}` : c.ref}</td>
                    <td>{cell(c)}</td><td>{cell(c2)}</td>
                  </tr>
                );
              })}
              {cierre && (
                <tr>
                  <td>{cierre.label}</td><td className="ref">{cierre.ref}</td>
                  <td colSpan={2}><span className={`rs r-${cierre.res}`}>{cierre.value}</span> <span className="ref">{T.st[cierre.res]}</span></td>
                </tr>
              )}
            </tbody>
          </table>
        ) : (
        <table className="rp-tbl">
          <thead>
            <tr><th style={{ width: "32%" }}>{T.criterio}</th><th>{T.valor}</th><th>{T.referencia}</th><th style={{ width: "20%" }}>{T.resultado}</th></tr>
          </thead>
          <tbody>
            {grupos.map((g, gi) => (
              <React.Fragment key={gi}>
                {g.title && <tr className="grp"><td colSpan={4}>{g.title}</td></tr>}
                {g.rows.map(c => (
                  <tr key={gi + c.key}>
                    <td>{c.label}</td><td>{c.value}</td><td className="ref">{c.ref}</td>
                    <td><span className={`rs r-${c.res}`}>{T.st[c.res]}</span></td>
                  </tr>
                ))}
              </React.Fragment>
            ))}
            {cierre && (
              <>
                {is2K && <tr className="grp"><td colSpan={4}>{T.maquina}</td></tr>}
                <tr>
                  <td>{cierre.label}</td><td>{cierre.value}</td><td className="ref">{cierre.ref}</td>
                  <td><span className={`rs r-${cierre.res}`}>{T.st[cierre.res]}</span></td>
                </tr>
              </>
            )}
          </tbody>
        </table>
        )}
        {s.fuerzaPieza != null && <div className="rp-note">{T.desglose}: {desglose}.</div>}
      </section>

      <section className="rp-sec">
        <h2><span>4</span>{T.s4}</h2>
        <ul className="rp-obs">
          {observaciones.map((o, i) => <li key={i} className={`r-${o.res}`}>{o.text}</li>)}
          {nConformes > 0 && <li className="r-ok">{observaciones.some(o => o.res !== "info") ? T.restoOk(nConformes) : T.todoOk}</li>}
        </ul>
      </section>

      <div className="rp-sign">
        <div>{T.elaborado}</div>
        <div>{T.revisado}</div>
      </div>
      <footer className="rp-foot">
        <span style={{ whiteSpace: "nowrap" }}>Walter Pack, {T.sub.toLowerCase()}</span>
        <span>{T.pie}</span>
        <span style={{ whiteSpace: "nowrap" }}>{T.pagina}</span>
      </footer>
    </div>
  );
}

window.PrintReport = PrintReport;
