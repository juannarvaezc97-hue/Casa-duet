#!/usr/bin/env node
/*
  casa-limpiar: borra lo temporal que dejó una obra, si puede demostrar que sobra; en la duda, se queda y se dice.

    casa-limpiar --obra <carpeta de la obra> [--borrar]      sin --borrar, sólo lista
    casa-limpiar --copia <ruta> --borrar                     con el sí del dueño: algo de lo que la limpieza dejó

  Qué borra `--obra`, cada carpeta entera o nada de ella:
    - `casa-<repo>--<obra>`, los nombres de las dos carpetas, en la carpeta temporal de cada sesión y en la raíz del temporal
      del sistema (`reglas.md`, 6: ahí dejan los agentes sus copias, sus guiones y sus salidas);
    - si `.casa/casa.json` trae `prefijoTemporales` y `prefijoCorrida`, las corridas cortadas de la suite, sin mirar los repos
      de prueba que tengan dentro: `<temporal>/<prefijoTemporales>/<prefijoCorrida><pid>-…`, si ese proceso ya no existe.

  Una carpeta de la obra se queda, y se dicen todas las razones:
    - hasta que el dueño diga que sí, si dentro hay un repo, sea de quien sea, con un commit que este repo no tiene, que git no
      lee o con su historia en otro sitio. Lo que no llegó a un commit sí se borra: las copias son de usar y tirar;
    - siempre, si dentro hay un worktree de un repo que sigue ahí, un repo que los tenga, algo que no se deja leer o el repo
      mismo, si el repo toma objetos de ella, o si un proceso tiene algo abierto (sólo se sabe en Windows).
  Se dicen y no se tocan: lo de otras obras de este repo; las carpetas de la suite que no dicen de quién son; y las
  copias de este repo que haya en otro sitio de las carpetas de las sesiones o en `.casa/obras/`. Un enlace nunca se sigue.

  Cómo borra: la llama `….mirando`, para que nadie escriba en ella mientras se mira; y después le devuelve su nombre, o la
  llama `….borrando` y la borra. Si se corta, `….borrando` ya está mirada, y `….mirando`, no.

  Códigos: 0, bien; 1, algo de la obra se queda; 2, mal invocado, y no se borró nada.
*/
import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';

const USO = 'casa-limpiar --obra <carpeta de la obra> [--borrar] | --copia <ruta> --borrar';

const mal = (que) => {
  console.error(`casa-limpiar: ${que}\nuso: ${USO}`);
  process.exit(2);
};

// Un GIT_DIR de fuera (un gancho, por ejemplo) haría mirar otro repo.
const entorno = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/i.test(k)));
function git(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, env: entorno, encoding: 'utf8', maxBuffer: 512 * 1024 * 1024, windowsHide: true });
  return r.status === 0 ? r.stdout.trim() : null;
}
// Los commits de un `.git`, también los que se apartaron con un `reset` o un `stash`. Null si git no lo lee. Con `--git-dir`,
// git no sube a buscar otro repo si éste está roto.
const commitsDe = (g) => git(dirname(g), '--git-dir', g, 'rev-list', '--all', '--reflog')?.split('\n').filter(Boolean) ?? null;

const mirar = (ruta) => lstatSync(ruta, { throwIfNoEntry: false });
const esCarpeta = (ruta) => mirar(ruta)?.isDirectory() === true; // un enlace no lo es, tampoco una unión de Windows
const real = (ruta) => realpathSync.native(ruta);
function leer(ruta) {
  try {
    return readFileSync(ruta, 'utf8').replace(/^\uFEFF/, '').trim();
  } catch {
    return null;
  }
}
function carpetasDe(ruta) {
  try {
    return readdirSync(ruta, { withFileTypes: true }).filter((h) => h.isDirectory()).map((h) => join(ruta, h.name));
  } catch {
    return [];
  }
}
function dentroDe(madre, ruta) {
  const r = relative(madre, ruta);
  return r !== '..' && !r.startsWith(`..${sep}`) && !isAbsolute(r);
}
// El `.git` de verdad de un repo: en un worktree es un fichero, `gitdir: <el .git de verdad>/worktrees/<nombre>`.
const adonde = (g) => resolve(dirname(g), leer(g)?.replace(/^gitdir:\s*/, '') ?? '');
const WORKTREE = /[\\/]worktrees[\\/][^\\/]+$/;
const gitDe = (r) => (mirar(join(r, '.git'))?.isFile() ? adonde(join(r, '.git')).replace(WORKTREE, '') : join(r, '.git'));

// Todo lo que hay en `ruta`, sin seguir enlaces: cuánto pesa, qué repos tiene, también los que no tienen carpeta de trabajo, y
// la primera carpeta que no se deja leer.
function recorrer(ruta, hay = { bytes: 0, gits: [], ilegible: null }) {
  const e = mirar(ruta);
  if (!e?.isDirectory()) return Object.assign(hay, { bytes: hay.bytes + (e?.size ?? 0) });
  let dentro = [];
  try {
    dentro = readdirSync(ruta);
  } catch {
    hay.ilegible ??= ruta;
  }
  if (dentro.includes('.git')) hay.gits.push(join(ruta, '.git'));
  if (basename(ruta) !== '.git' && ['HEAD', 'objects', 'refs'].every((x) => dentro.includes(x))) hay.gits.push(ruta);
  for (const h of dentro) recorrer(join(ruta, h), hay);
  return hay;
}
const mb = (bytes) => `${(bytes / 1048576).toFixed(1).replace('.', ',')} MB`;
const peso = (ruta) => mb(recorrer(ruta).bytes);

let repo;
const RESTOS = /(\.(mirando|borrando))+$/;
// Lo que se sabe por el nombre, antes de cambiarlo: que el repo, o los objetos que toma prestados, están en `ruta`.
function esDelRepo(ruta) {
  if (dentroDe(ruta, repo) || dentroDe(ruta, gitDe(repo))) return 'el repo está dentro';
  const objetos = join(gitDe(repo), 'objects');
  const prestados = (leer(join(objetos, 'info', 'alternates')) ?? '').split('\n').filter(Boolean);
  const suNombre = ruta.replace(RESTOS, '');
  return prestados.some((p) => dentroDe(suNombre, resolve(objetos, p))) ? 'el repo toma objetos de ella' : null;
}

let suyos;
// Por qué se queda lo que hay en `ruta`, que se llamaba `antes`: `siempre`, o sólo `sinPermiso` del dueño, con todas sus
// razones: su sí vale para la carpeta entera. Vacío, si se puede demostrar que sobra.
function porQueSeQueda(ruta, { gits, ilegible }, antes = ruta) {
  if (ilegible !== null) return { siempre: `${ilegible} no se deja leer` };
  const razones = new Set();
  for (const g of gits) {
    if (mirar(g).isFile()) {
      const dice = adonde(g);
      const a = dentroDe(antes, dice) ? join(ruta, relative(antes, dice)) : dice;
      if (WORKTREE.test(a) && existsSync(a)) return { siempre: `${dirname(g)} es un worktree: se quita con git worktree remove` };
      // La de un submódulo está en `.git/modules`, y se mira allí.
      if (!gits.includes(a)) razones.add(`${dirname(g)} tiene su historia en otro sitio`);
      continue;
    }
    if (carpetasDe(join(g, 'worktrees')).length > 0) return { siempre: `${g} tiene worktrees` };
    const commits = commitsDe(g);
    suyos ??= new Set(commitsDe(gitDe(repo)) ?? ['git no lee este repo']);
    const propios = commits?.filter((c) => !suyos.has(c)).length;
    if (suyos.has('git no lee este repo')) razones.add('git no lee este repo');
    else if (commits === null) razones.add(`${g}: git no lo lee`);
    else if (propios > 0) razones.add(`${g} tiene ${propios} commit${propios === 1 ? '' : 's'} que este repo no tiene`);
  }
  return { sinPermiso: [...razones].join('; ') || undefined };
}

// Los procesos que nombran `ruta` en su orden: «<pid> <nombre>». Sólo para decirlo.
function quienes(ruta) {
  if (process.platform !== 'win32') return '';
  const orden = 'Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and '
    + '$_.CommandLine.ToLower().Replace("/", "\\").Contains($env:CASA_RUTA) } | ForEach-Object { "$($_.ProcessId) $($_.Name)" }';
  const env = { ...process.env, CASA_RUTA: ruta.toLowerCase() };
  const r = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', orden], { env, encoding: 'utf8', timeout: 20000, windowsHide: true });
  return (r.stdout ?? '').split(/\r?\n/).filter((l) => l && ![process.pid, process.ppid].includes(Number.parseInt(l, 10))).join(', ');
}

const conSuSi = (ruta) => `; con el sí del dueño: casa-limpiar --copia "${ruta}" --borrar`;
let [borrados, bytes] = [0, 0];
const queda = [];
// Un antivirus puede tener algo abierto un momento: se prueba durante dos segundos.
function llamar(ruta, nueva) {
  for (let vez = 1; ; vez++) {
    try {
      renameSync(ruta, nueva);
      return nueva;
    } catch (error) {
      if (vez === 11) throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200);
    }
  }
}
function mover(ruta, a) {
  let nueva = `${ruta.replace(RESTOS, '')}.${a}`;
  while (mirar(nueva)) nueva += `.${a}`;
  return llamar(ruta, nueva);
}
function borrar(ruta, { conPermiso = false, deLaSuite = false } = {}) {
  const yaMirada = ruta.endsWith('.borrando');
  let ahora = ruta;
  try {
    const suyo = esDelRepo(ruta);
    if (suyo !== null) return void queda.push(`${ruta}: ${suyo}`);
    if (!yaMirada) ahora = mover(ruta, 'mirando');
    const hay = recorrer(ahora);
    if (!yaMirada) {
      const { siempre, sinPermiso } = deLaSuite ? {} : porQueSeQueda(ahora, hay, ruta);
      const razon = siempre ?? (conPermiso ? undefined : sinPermiso);
      if (razon !== undefined) {
        const suya = mirar(ruta.replace(RESTOS, '')) ? ruta : ruta.replace(RESTOS, '');
        llamar(ahora, suya);
        return void queda.push(`${suya}, ${mb(hay.bytes)}: ${razon.replaceAll(ahora, suya)}${siempre ? '' : conSuSi(suya)}`);
      }
      ahora = mover(ahora, 'borrando');
    }
    rmSync(ahora, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    [borrados, bytes] = [borrados + 1, bytes + hay.bytes];
  } catch (error) {
    const pids = ['EBUSY', 'EPERM', 'EACCES'].includes(error.code) ? quienes(ruta) : null;
    queda.push(`${ahora}: ${pids === null ? error.message : `en uso${pids === '' ? ', o sin permiso' : ` por ${pids}`}`}`);
  }
}

// Las carpetas temporales de las sesiones: `<temporal>/claude*/…/scratchpad`, a dos o tres niveles.
const deSesiones = (temporal) => carpetasDe(temporal)
  .filter((d) => basename(d).startsWith('claude'))
  .flatMap(carpetasDe)
  .flatMap((d) => [d, ...carpetasDe(d)])
  .map((d) => join(d, 'scratchpad')).filter(esCarpeta);

// Las copias de este repo a uno o dos niveles de `lugares`. Los remotos se leen del fichero: preguntárselo a git son 40 ms por
// copia, y puede haber cientos; y sólo los de `[remote …]`: los de un submódulo son de otro repo. El repo mismo no es una copia.
function copiasSueltas(lugares) {
  const igual = (x) => x.replaceAll('"', '').replace(/[\\/]+/g, '/').replace(/\/$/, '').toLowerCase();
  const remotos = (g) => (leer(join(g, 'config')) ?? '').split(/^\s*(?=\[)/m).filter((s) => s.startsWith('[remote '))
    .flatMap((s) => [...s.matchAll(/^\s*url\s*=\s*(.+?)\s*$/gm)]).map((m) => igual(m[1]));
  const propio = gitDe(repo);
  const suyas = [igual(repo), igual(dirname(propio)), ...remotos(propio)];
  return lugares.flatMap(carpetasDe)
    .flatMap((d) => (mirar(join(d, '.git')) ? [d] : carpetasDe(d).filter((x) => mirar(join(x, '.git')))))
    .filter((d) => igual(gitDe(d)) !== igual(propio) && remotos(gitDe(d)).some((r) => suyas.includes(r)));
}

function deLaSuite(temporal) {
  const hay = { cortadas: [], vivas: [], sinDueno: [], carpeta: '' };
  let c = null;
  try {
    c = JSON.parse(leer(join(repo, '.casa', 'casa.json')));
  } catch {
    // Sin configuración legible no se sabe qué deja la suite.
  }
  const nombre = (x) => typeof x === 'string' && /^[\w-][\w.-]*$/.test(x);
  // Un prefijo que acaba en cifra haría leer el número de otro proceso.
  if (!nombre(c?.prefijoTemporales) || !nombre(c.prefijoCorrida) || /\d$/.test(c.prefijoCorrida)) return hay;
  hay.carpeta = join(temporal, c.prefijoTemporales);
  if (!esCarpeta(hay.carpeta)) return hay;
  const vive = (pid) => {
    try {
      return process.kill(pid, 0);
    } catch (error) {
      return error.code !== 'ESRCH'; // en la duda, vive
    }
  };
  const prefijo = c.prefijoCorrida.toLowerCase();
  for (const ruta of carpetasDe(hay.carpeta)) {
    const h = basename(ruta).toLowerCase();
    const pid = h.startsWith(prefijo) ? /^-?(\d+)-/.exec(h.slice(prefijo.length))?.[1] : undefined;
    (pid === undefined ? hay.sinDueno : vive(Number(pid)) ? hay.vivas : hay.cortadas).push(ruta);
  }
  return hay;
}

// ── La llamada ──
const dado = {};
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const que = argv[i].slice(2);
  if (argv[i] === '--borrar') dado.borrar = true;
  else if (['--obra', '--copia', '--temporal'].includes(argv[i]) && argv[i + 1] && !argv[i + 1].startsWith('--') && !(que in dado)) dado[que] = argv[++i];
  else mal(`no entiendo «${argv[i]}»`);
}
if ((dado.obra === undefined) === (dado.copia === undefined)) mal('hace falta --obra o --copia, una de las dos');

// `--temporal` es para las pruebas. En macOS y Linux las sesiones usan /tmp, que puede no ser el del sistema.
const temporales = [...new Set((dado.temporal ? [dado.temporal] : [tmpdir(), ...(process.platform === 'win32' ? [] : ['/tmp'])])
  .filter(existsSync).map(real))];
if (!esCarpeta(resolve(dado.obra ?? '.'))) mal(`no está la carpeta ${dado.obra}`);
const donde = real(resolve(dado.obra ?? '.')); // con sus mayúsculas de verdad
const raiz = git(donde, 'rev-parse', '--show-toplevel');
if (raiz === null) mal(`${donde} no está en un repo de git`);
repo = real(raiz);
const sesiones = temporales.flatMap(deSesiones);
const deEste = `casa-${basename(repo)}--`;
const deObras = [...temporales, ...sesiones].flatMap(carpetasDe).filter((d) => basename(d).startsWith(deEste));
const sueltas = copiasSueltas([...sesiones, join(repo, '.casa', 'obras')]).filter((c) => !deObras.some((d) => dentroDe(d, c)));

if (dado.copia !== undefined) {
  const copia = resolve(dado.copia);
  const es = esCarpeta(copia) && [...deObras, ...sueltas].some((c) => real(c) === real(copia));
  if (!es) mal(`${copia} no es de una obra de este repo ni una copia suya de las que enseña --obra`);
  if (!dado.borrar) mal('--copia pide --borrar, y el sí del dueño');
  borrar(real(copia), { conPermiso: true });
} else {
  if (donde === repo || !existsSync(join(donde, 'progress.md'))) mal(`${donde} no es la carpeta de una obra: no tiene progress.md`);
  const suyas = deObras.filter((d) => basename(d).replace(RESTOS, '') === deEste + basename(donde));
  const suite = temporales.map(deLaSuite);
  const cortadas = suite.flatMap((s) => s.cortadas);
  const mirada = (d, hay = recorrer(d), siempre = esDelRepo(d)) => ({
    pesa: mb(hay.bytes), ...(siempre ? { siempre } : d.endsWith('.borrando') ? {} : porQueSeQueda(d, hay)),
  });
  if (dado.borrar) {
    for (const d of suyas) borrar(d);
    for (const d of cortadas) borrar(d, { deLaSuite: true });
  } else {
    for (const d of suyas) {
      const { pesa, siempre, sinPermiso } = mirada(d);
      console.log(`${pesa}  ${d}${siempre || sinPermiso ? `: se quedaría, ${siempre ?? sinPermiso}` : ''}`);
    }
    for (const d of cortadas) console.log(`${peso(d)}  ${d}`);
  }
  if (suyas.length + cortadas.length === 0) console.log('nada que limpiar');
  for (const s of suite) {
    for (const v of s.vivas) console.log(`en marcha, no se toca: ${v}`);
    const suman = mb(s.sinDueno.reduce((n, x) => n + recorrer(x).bytes, 0));
    if (s.sinDueno.length > 0) console.log(`no dice de quién es, no se toca: ${s.sinDueno.length} en ${s.carpeta}, ${suman}`);
  }
  for (const d of deObras.filter((x) => !suyas.includes(x))) console.log(`de otra obra, no se toca: ${d}, ${peso(d)}`);
  for (const c of sueltas) {
    const { pesa, siempre, sinPermiso } = mirada(c);
    const razon = siempre || sinPermiso ? `: ${siempre ?? sinPermiso}` : '';
    console.log(`copia de este repo en otro sitio, ${pesa}: ${c}${razon}${siempre ? '' : conSuSi(c)}`);
  }
}
if (borrados > 0) console.log(`borrado: ${borrados}, ${mb(bytes)}`);
for (const q of queda) console.log(`se queda: ${q}`);
process.exit(queda.length > 0 ? 1 : 0);
