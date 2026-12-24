#!/usr/bin/env node
/*
  casa-coste: el coste en dólares y el reloj de una sesión de Claude Code, con sus agentes y con el consejero (spec §5.3).

    casa-coste [--sesion <id>] [--proyecto <carpeta>] [--desde <UTC>] [--hasta <UTC>] [--json]
    casa-coste --obra <carpeta de la obra> [--proyecto <carpeta>] [--hasta <UTC>] [--json]

  Sin --sesion, la transcripción más nueva del proyecto. Sin --proyecto, la carpeta en que se llama. Sin --desde o sin
  --hasta, la sesión entera por ese lado (las horas incluyen sus segundos exactos). Las transcripciones están en la carpeta
  de CLAUDE_CONFIG_DIR (o ~/.claude), en projects/<carpeta del proyecto>/: la sesión, y sus agentes en <sesion>/subagents/,
  cada uno con su .meta.json (de ahí sale el tipo: lo que va tras el último «:» de agentType).

  Con --obra, todas las sesiones que nombran su diseno-notas.md y su progress.md, una vez cada una y desde el mensaje que
  puso a trabajar a cada una: contar desde `Empieza:` deja fuera lo gastado hasta apuntar esa hora.

  Cómo cuenta: por cada respuesta del asistente, una vez por id y por transcripción, con el MÁXIMO de cada campo entre sus
  renglones. Cada parte (controlador, un tipo de agente, consejero) suma entrada, escritura de caché (5 min y 1 h), lectura
  y salida, a precio del modelo de esa respuesta. Un modelo <synthetic> se salta. Las entradas advisor_message de
  usage.iterations son el consejero: vale la lista del ÚLTIMO renglón de la respuesta que la trae, una vez; las demás
  entradas de iterations ya están sumadas arriba y no se cuentan otra vez.

  Precios: https://platform.claude.com/docs/en/about-claude/pricing, leída entera el 2026-12-21; USD por millón de tokens.
  El modo rápido (usage.speed) y la región «us» no cambian la cuenta: salen en un aviso con cuántas respuestas los traen.

  Salida: un renglón por parte, TOTAL (con el consejero), SIN CONSEJERO y «reloj <n> min» (de la primera a la última respuesta
  de la ventana, redondeado al minuto más cercano; con --obra, la suma de los de sus sesiones). Con --json, lo mismo en un objeto.
  Códigos: 0, bien; 2, mal invocado o sesión que no está; 3, total incompleto: falta un precio o una sesión de la obra.
*/
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Modelo → USD por millón: entrada, escritura de 5 min, escritura de 1 h, lectura y salida.
const PRECIO = {
  'claude-fable-5-2': { in: 8, w5: 10, w1: 16, r: 0.2, out: 40 },
  'claude-fable-5-1': { in: 10, w5: 12.5, w1: 20, r: 0.25, out: 50 },
  'claude-fable-5': { in: 10, w5: 12.5, w1: 20, r: 1, out: 50 },
  'claude-opus-5-6': { in: 4, w5: 5, w1: 8, r: 0.2, out: 20 },
  'claude-opus-5-5': { in: 4, w5: 5, w1: 8, r: 0.2, out: 20 },
  'claude-opus-5': { in: 5, w5: 6.25, w1: 10, r: 0.5, out: 25 },
  'claude-sonnet-5-6': { in: 2, w5: 2.5, w1: 4, r: 0.1, out: 10 },
  'claude-sonnet-5-5': { in: 2, w5: 2.5, w1: 4, r: 0.1, out: 10 },
  'claude-sonnet-5': { in: 2, w5: 2.5, w1: 4, r: 0.2, out: 10 },
  // Haiku 5.5 va por tramos: si la entrada entera de la respuesta (entrada, escrituras y lectura de caché) pasa de 100.000
  // tokens, esa respuesta entera, también su salida, va al precio de `sobre`.
  'claude-haiku-5-5': { in: 0.1, w5: 0.125, w1: 0.2, r: 0.01, out: 0.5, sobre: { umbral: 100000, in: 0.5, w5: 0.625, w1: 1, r: 0.05, out: 2.5 } },
  'claude-haiku-4-5': { in: 1, w5: 1.25, w1: 2, r: 0.1, out: 5 },
};
const CONTROLADOR = 'controlador';
const CONSEJERO = 'consejero';
const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
const CAMPOS = ['in', 'w5', 'w1', 'wx', 'cr', 'out'];
const USO = 'uso: casa-coste [--sesion <id> | --obra <carpeta>] [--proyecto <carpeta>] [--desde <UTC>] [--hasta <UTC>] [--json]';

const mal = (mensaje) => {
  console.error(mensaje);
  process.exit(2);
};
const redondo = (x) => Math.round(x * 1e9) / 1e9;

function leerArgs(argv) {
  const o = { json: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--json') {
      o.json = true;
      continue;
    }
    const clave = ['--sesion', '--obra', '--proyecto', '--desde', '--hasta'].includes(argv[i]) ? argv[i].slice(2) : null;
    if (clave === null || argv[i + 1] === undefined) mal(USO);
    o[clave] = argv[++i];
  }
  if (o.obra !== undefined && (o.sesion !== undefined || o.desde !== undefined)) mal(USO);
  return o;
}

// El modelo que cobra la tabla: el mismo, o el mismo sin su fecha final (claude-haiku-4-5-20251001 → claude-haiku-4-5).
function nombreDePrecio(modelo) {
  if (typeof modelo !== 'string') return null;
  if (PRECIO[modelo]) return modelo;
  const sinFecha = modelo.replace(/-\d{8}$/, '');
  return PRECIO[sinFecha] ? sinFecha : null;
}

// Los tokens de un bloque `usage` (o de una entrada del consejero). La escritura sin desglose cuenta como de 5 minutos.
function tokensDe(u) {
  const cc = u.cache_creation ?? {};
  const w5 = cc.ephemeral_5m_input_tokens ?? 0;
  const w1 = cc.ephemeral_1h_input_tokens ?? 0;
  return {
    in: u.input_tokens ?? 0,
    w5,
    w1,
    wx: Math.max(0, (u.cache_creation_input_tokens ?? 0) - w5 - w1),
    cr: u.cache_read_input_tokens ?? 0,
    out: u.output_tokens ?? 0,
  };
}

// Las respuestas de una transcripción: una por id, con el máximo de cada campo; el consejero, el de la última línea que lo trae.
function respuestasDe(f, avisos) {
  const porId = new Map();
  let rotos = 0;
  for (const linea of fs.readFileSync(f, 'utf8').split('\n')) {
    if (linea.trim() === '') continue;
    let j;
    try {
      j = JSON.parse(linea);
    } catch {
      rotos++;
      continue;
    }
    const m = j.message;
    if (j.type !== 'assistant' || !m || !m.usage) continue;
    const id = m.id ?? j.uuid;
    let r = porId.get(id);
    if (r === undefined) {
      r = { modelo: m.model, ts: Date.parse(j.timestamp), ...Object.fromEntries(CAMPOS.map((k) => [k, 0])), rapido: false, region: false, consejeros: [] };
      porId.set(id, r);
    }
    const t = tokensDe(m.usage);
    for (const k of CAMPOS) r[k] = Math.max(r[k], t[k]);
    if (m.usage.speed === 'fast') r.rapido = true;
    if (m.usage.inference_geo === 'us') r.region = true;
    if (Array.isArray(m.usage.iterations)) r.consejeros = m.usage.iterations.filter((e) => e && e.type === 'advisor_message');
  }
  if (rotos > 0) avisos.push(`${rotos} renglón(es) que no son JSON en ${path.basename(f)}: se saltan`);
  return [...porId.values()];
}

// El coste de unos tokens de un modelo, en USD, partido en sus cuatro sumandos; `null` si el modelo no tiene precio.
function costoDe(modelo, t) {
  const nombre = nombreDePrecio(modelo);
  if (nombre === null) return null;
  const base = PRECIO[nombre];
  const entradaEntera = t.in + t.w5 + t.wx + t.w1 + t.cr;
  const p = base.sobre !== undefined && entradaEntera > base.sobre.umbral ? base.sobre : base;
  const entrada = (t.in * p.in) / 1e6;
  const escritura = ((t.w5 + t.wx) * p.w5 + t.w1 * p.w1) / 1e6;
  const lectura = (t.cr * p.r) / 1e6;
  const salida = (t.out * p.out) / 1e6;
  return { entrada, escritura, lectura, salida, usd: entrada + escritura + lectura + salida };
}

function tipoDe(meta) {
  try {
    const v = JSON.parse(fs.readFileSync(meta, 'utf8'));
    return String(v.agentType ?? '').split(':').pop() || 'sin tipo';
  } catch {
    return 'sin tipo';
  }
}

// La sesión y sus agentes, con el papel de cada transcripción.
function transcripcionesDe(dir, sesion) {
  const lista = [{ f: path.join(dir, sesion + '.jsonl'), papel: CONTROLADOR }];
  const sub = path.join(dir, sesion, 'subagents');
  if (fs.existsSync(sub)) {
    for (const nombre of fs.readdirSync(sub).filter((n) => /^agent-.*\.jsonl$/.test(n)).sort()) {
      lista.push({ f: path.join(sub, nombre), papel: tipoDe(path.join(sub, nombre.replace(/\.jsonl$/, '.meta.json'))) });
    }
  }
  return lista;
}

function sesionMasNueva(dir) {
  const lista = fs
    .readdirSync(dir)
    .filter((n) => n.endsWith('.jsonl'))
    .map((n) => ({ n, t: fs.statSync(path.join(dir, n)).mtimeMs }))
    .sort((a, b) => b.t - a.t);
  return lista.length === 0 ? null : lista[0].n.replace(/\.jsonl$/, '');
}

// Las sesiones de una obra: cada una, con la primera hora de «Empieza:» que lleva a su lado (Infinity, si no la lleva).
function sesionesDeObra(carpeta) {
  const horas = new Map();
  for (const f of ['diseno-notas.md', 'progress.md'].map((n) => path.join(carpeta, n)).filter((f) => fs.existsSync(f))) {
    for (const linea of fs.readFileSync(f, 'utf8').split('\n').filter((l) => /sesi[oó]n/i.test(l))) {
      const hora = Date.parse(/Empieza: *`?([\d-]+T[\d:.]+Z)/.exec(linea)?.[1] ?? '') || Infinity;
      for (const [id] of linea.matchAll(/\b[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\b/g)) horas.set(id, Math.min(hora, horas.get(id) ?? Infinity));
    }
  }
  if (horas.size === 0) mal(`no hay ninguna sesión apuntada en ${carpeta}`);
  return [...horas];
}

// La hora del último mensaje escrito al que contestaba la sesión a esa hora; sin ninguno antes, o sin hora, desde el principio.
function mensajeAntesDe(f, hora) {
  const mensajes = fs.readFileSync(f, 'utf8').split('\n').filter((l) => /"type":"user"/.test(l) && !/"type":"tool_result"/.test(l)).flatMap((l) => {
    try { return [JSON.parse(l)]; } catch { return []; }
  });
  return Math.max(...mensajes.filter((j) => j.type === 'user' && !j.isMeta && hora < Infinity).map((j) => Date.parse(j.timestamp)).filter((t) => t <= hora));
}

function main() {
  const o = leerArgs(process.argv.slice(2));
  const desde = o.desde === undefined ? -Infinity : Date.parse(o.desde);
  const hasta = o.hasta === undefined ? Infinity : Date.parse(o.hasta);
  // Una hora sin Z se leería como local: se rechaza, igual que una hora mala.
  const enUtc = (v) => v === undefined || ISO_UTC.test(v);
  if (!enUtc(o.desde) || !enUtc(o.hasta) || Number.isNaN(desde) || Number.isNaN(hasta)) mal('--desde y --hasta tienen que ser horas UTC, como 2026-12-21T10:00:00Z');
  const proyecto = path.resolve(o.proyecto ?? process.cwd());
  const configDir = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
  const dir = path.join(configDir, 'projects', proyecto.replace(/[^a-zA-Z0-9]/g, '-'));
  if (!fs.existsSync(dir)) mal(`no hay transcripts de este proyecto en ${dir}`);
  const pedidas = o.obra === undefined ? [[o.sesion ?? sesionMasNueva(dir) ?? mal(`no hay transcripts de este proyecto en ${dir}`), desde]] : sesionesDeObra(o.obra);
  const transcripcion = (id) => path.join(dir, id + '.jsonl');
  const sesiones = pedidas.filter(([id]) => fs.existsSync(transcripcion(id)));
  const perdidas = pedidas.map(([id]) => id).filter((id) => !fs.existsSync(transcripcion(id)));
  if (sesiones.length === 0) mal(`sesión no encontrada: ${perdidas.join(', ')} (en ${dir})`);

  const partes = new Map();
  const parte = (papel) => {
    if (!partes.has(papel)) partes.set(papel, { entrada: 0, escritura: 0, lectura: 0, salida: 0, usd: 0, respuestas: 0, consultas: 0, tokens_in: 0, tokens_out: 0, sin_precio: [] });
    return partes.get(papel);
  };
  const sumar = (papel, modelo, t, esRespuesta) => {
    const p = parte(papel);
    if (esRespuesta) p.respuestas++;
    p.tokens_in += t.in;
    p.tokens_out += t.out;
    const c = costoDe(modelo, t);
    if (c === null) {
      if (!p.sin_precio.includes(modelo)) p.sin_precio.push(modelo);
      return;
    }
    for (const k of ['entrada', 'escritura', 'lectura', 'salida', 'usd']) p[k] += c[k];
  };
  parte(CONTROLADOR);
  parte(CONSEJERO);

  const avisos = [];
  const modos = { rapido: 0, region: 0 };
  let ms = 0;
  for (const [id, hora] of sesiones) {
    const inicio = o.obra === undefined ? hora : mensajeAntesDe(transcripcion(id), hora);
    const horas = [];
    for (const t of transcripcionesDe(dir, id)) {
      for (const r of respuestasDe(t.f, avisos)) {
        if (r.modelo === '<synthetic>' || Number.isNaN(r.ts) || r.ts < inicio || r.ts > hasta) continue;
        sumar(t.papel, r.modelo, r, true);
        for (const e of r.consejeros) {
          if (typeof e.model !== 'string') { avisos.push('una entrada del consejero no trae modelo: se salta'); continue; }
          parte(CONSEJERO).consultas++;
          sumar(CONSEJERO, e.model, tokensDe(e), false);
        }
        horas.push(r.ts);
        if (r.rapido) modos.rapido++;
        if (r.region) modos.region++;
      }
    }
    if (horas.length > 0) ms += Math.max(...horas) - Math.min(...horas);
  }
  if (modos.rapido > 0) avisos.push(`modo rápido en ${modos.rapido} respuesta(s): no cambia la cuenta`);
  if (modos.region > 0) avisos.push(`región «us» en ${modos.region} respuesta(s): no cambia la cuenta`);

  const reloj = Math.round(ms / 60000);
  const orden = [CONTROLADOR, ...[...partes.keys()].filter((k) => k !== CONTROLADOR && k !== CONSEJERO).sort(), CONSEJERO];
  const todas = orden.map((k) => partes.get(k));
  const noConsejero = todas.filter((p, i) => orden[i] !== CONSEJERO);
  const sinPrecio = [...new Set(todas.flatMap((p) => p.sin_precio))];
  // Lo que deja incompleta la suma de una lista de partes: los modelos sin precio y las sesiones que no están.
  const faltaEn = (lista) => [...new Set(lista.flatMap((p) => p.sin_precio))].map((m) => `el precio de ${m}`).concat(perdidas.map((id) => `la sesión ${id}`));
  const suma = (lista) => lista.reduce((a, p) => a + p.usd, 0);
  const total = faltaEn(todas).length === 0 ? redondo(suma(todas)) : null;
  const sinConsejeroUsd = faltaEn(noConsejero).length === 0 ? redondo(suma(noConsejero)) : null;
  const redondearParte = (p) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, typeof v === 'number' ? redondo(v) : v]));

  const salida = {
    sesion: sesiones.map(([id]) => id).join(', '),
    proyecto,
    carpeta: dir,
    reloj,
    partes: Object.fromEntries(orden.map((k) => [k, redondearParte(partes.get(k))])),
    sin_consejero: sinConsejeroUsd,
    total,
    sin_precio: sinPrecio,
    modos,
    avisos,
  };
  if (o.json) {
    console.log(JSON.stringify(salida, null, 2));
  } else {
    for (const k of orden) {
      const p = partes.get(k);
      const q = salida.partes[k];
      const sp = p.sin_precio.length > 0 ? `  sin precio (${p.sin_precio.join(', ')}; ${p.tokens_in} entrada, ${p.tokens_out} salida)` : '';
      const cuenta = k === CONSEJERO ? `${p.consultas} consultas` : `${p.respuestas} respuestas`;
      console.log(`${k} ${q.usd.toFixed(2)}  entrada ${q.entrada.toFixed(2)}  escritura ${q.escritura.toFixed(2)}  lectura ${q.lectura.toFixed(2)}  salida ${q.salida.toFixed(2)}  (${cuenta})${sp}`);
    }
    console.log(total === null ? `TOTAL incompleto: falta ${faltaEn(todas).join(', ')}` : `TOTAL ${total.toFixed(2)}`);
    console.log(sinConsejeroUsd === null ? `SIN CONSEJERO incompleto: falta ${faltaEn(noConsejero).join(', ')}` : `SIN CONSEJERO ${sinConsejeroUsd.toFixed(2)}`);
    console.log(`reloj ${reloj} min`);
    for (const a of avisos) console.log('aviso: ' + a);
  }
  process.exitCode = total === null ? 3 : 0;
}

main();
