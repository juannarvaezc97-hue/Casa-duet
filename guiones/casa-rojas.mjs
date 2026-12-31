#!/usr/bin/env node
/*
  casa-rojas: de una suite roja, dice si cae algo que no estuviera ya en la lista de las que caen en este equipo. Sólo de la
  variante de Duet: un proyecto que pide Windows no sale nunca en verde en Linux.

    casa-rojas --lista <fichero> <salida de la suite>              compara
    casa-rojas --lista <fichero> --guardar <salida de la suite>    añade a la lista las que caen; las que ya están se quedan

  La salida es la que deja la orden de la suite de `obra`: el commit, lo que escribió la suite y un renglón `EXIT=<código>`. Se
  mira hasta el primero, así que un bloque `SOLAS:` de detrás no cuenta. Lee vitest y `node --test`, en
  sus informes tap y spec; en spec, si hay pruebas dentro de otras, hay que pedirle el tap.

  Un caso es su fichero y su nombre. En las rutas de un nombre no cuentan ni los números de tres cifras o más ni el trozo de
  seis letras al azar de una carpeta temporal: cambian en cada corrida. Si uno cae más veces que en la lista, es nuevo. En la
  lista, un renglón vacío o que empiece por # no es un caso.

  No adivina: si la suite no acabó con 1, si un fichero no llegó a cargar, si no reconoce la salida o si los casos que nombra no
  son tantos como los que cuenta, sale 2. Lo que la suite escribe detrás de su resumen (la cobertura, un aviso) no lo juzga: lo enseña.

  Códigos: 0, no cae ninguna nueva; 1, cae alguna, y las nombra; 2, no se puede decir, y no vale por verde.
*/
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { parseArgs, stripVTControlCharacters } from 'node:util';

const mal = (porque) => {
  console.error(`casa-rojas: ${porque}`);
  process.exit(2);
};

const nombre = (caso) => caso.trim().replace(/[^\s"'«»`]*[\\/][^\s"'«»`]*/g, (ruta) => ruta
  .replace(/([-_.])[A-Za-z0-9]{6}(?=[\\/]|$)/g, '$1<azar>').replace(/\d{3,}/g, '<n>'));

const noCarga = (fichero) => mal(`${fichero} no llegó a cargar: sus pruebas no corrieron, y eso no es una que cae`);

const cuenta = (casos) => casos.reduce((m, c) => m.set(c, (m.get(c) ?? 0) + 1), new Map());

function deVitest(renglones) {
  const dice = (que) => renglones.map((l) => new RegExp(`^\\s*${que}\\s+(?:(\\d+) failed)?.*\\(\\d+\\)$`).exec(l)).findLast(Boolean);
  const [ficheros, pruebas] = [dice('Test Files'), dice('Tests')];
  if (!ficheros || !pruebas) return null;
  if (renglones.some((l) => /Unhandled (Errors?|Rejections?)|^\s*Errors\s+\d+ error/.test(l))) mal('hay un error fuera de las pruebas');
  const caen = renglones.map((l) => /^\s*FAIL\s+(\S.*)$/.exec(l)?.[1]).filter(Boolean);
  const sinCaso = caen.find((c) => !c.includes(' > '));
  if (sinCaso) noCarga(sinCaso.split(' [ ')[0]);
  if (caen.length !== Number(pruebas[1] ?? 0)) mal(`la suite cuenta ${pruebas[1] ?? 0} casos rojos y nombra ${caen.length}`);
  const suyos = new Set(caen.map((c) => c.split(' > ')[0]));
  if (suyos.size !== Number(ficheros[1] ?? 0)) mal(`la suite cuenta ${ficheros[1] ?? 0} ficheros rojos y nombra ${suyos.size}`);
  return { caen, fin: renglones.findLastIndex((l) => /^\s*Duration\s/.test(l)) };
}

function deNode(renglones) {
  const dice = (que) => renglones.map((l) => new RegExp(`^[ℹ#] ${que} (\\d+)$`).exec(l)).findLast(Boolean)?.[1];
  const [fallan, cortadas] = [dice('fail'), dice('cancelled')];
  if (fallan === undefined) return null;
  if (cortadas !== '0') mal(`la suite cortó ${cortadas} casos`);
  const caen = [];
  let padres = 0; // en tap, una prueba que cae sólo por las de dentro: la suite la cuenta, y no es otro caso
  const anota = (donde, cual) => {
    const suyo = relative(process.cwd(), donde);
    const fichero = suyo.startsWith('..') ? donde : suyo;
    if (`/${donde}`.endsWith(`/${cual}`)) noCarga(fichero);
    caen.push(`${fichero} > ${cual}`);
  };
  const tap = renglones.some((l) => /^TAP version \d+$/.test(l));
  const desde = tap ? 0 : renglones.findLastIndex((l) => l === '✖ failing tests:') + 1;
  for (let i = desde; (tap || desde > 0) && i < renglones.length; i++) {
    if (tap) {
      const cual = /^( *)not ok \d+ - (.*)$/.exec(renglones[i]);
      if (!cual || / # (TODO|SKIP)\b/.test(cual[2])) continue;
      const fin = renglones.indexOf(`${cual[1]}  ...`, i);
      const dato = (que) => renglones.slice(i, fin).map((l) => new RegExp(`^${cual[1]}  ${que}: '(.*)'$`).exec(l)?.[1]).find(Boolean);
      const [tipo, porque, donde] = [dato('type'), dato('failureType'), dato('location')?.replace(/:\d+:\d+$/, '')];
      if (porque === 'subtestsFailed') padres += tipo === 'test' ? 1 : 0;
      else if (tipo === 'test' && donde) anota(donde, cual[2]);
      else mal(`no sé leer qué pasó en «${cual[2]}»`);
    } else {
      const [donde, cual] = [/^test at (.+):\d+:\d+$/.exec(renglones[i]), /^✖ (.*) \([\d.]+ms\)$/.exec(renglones[i + 1] ?? '')];
      if (donde && cual) anota(donde[1], cual[1]);
    }
  }
  if (caen.length + padres !== Number(fallan)) {
    mal(`la suite cuenta ${fallan} casos rojos y nombra ${caen.length + padres}${tap ? '' : '; córrela con NODE_OPTIONS=--test-reporter=tap'}`);
  }
  return { caen, fin: renglones.length };
}

let o;
try {
  o = parseArgs({ allowPositionals: true, options: { lista: { type: 'string' }, guardar: { type: 'boolean' } } });
} catch (e) {
  mal(e.message);
}
const [{ lista, guardar }, [salida, ...sobra]] = [o.values, o.positionals];
if (!lista || !salida || sobra.length) mal('se usa así: casa-rojas --lista <fichero> [--guardar] <salida de la suite>');
if (!existsSync(salida)) mal(`no existe ${salida}`);

const todo = stripVTControlCharacters(readFileSync(salida, 'utf8')).split(/\r?\n/);
const corte = todo.findIndex((l) => /^EXIT=\d+$/.test(l));
if (corte < 0) mal('la suite no acabó: falta su renglón EXIT=');
if (todo[corte] === 'EXIT=0') {
  console.log('la suite está en verde: no hay nada que comparar');
  process.exit(0);
}
if (todo[corte] !== 'EXIT=1') mal(`la suite salió con ${todo[corte]}, y una prueba que cae sale 1`);
const renglones = todo.slice(0, corte);
const leida = deVitest(renglones) ?? deNode(renglones) ?? mal('no sé leer esta salida: sólo vitest y node --test');
if (leida.caen.length === 0) mal('la suite salió roja y no cae ningún caso');

const antes = existsSync(lista) ? readFileSync(lista, 'utf8').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#')) : null;
const quedan = cuenta((antes ?? []).map(nombre));
const nuevas = leida.caen.filter((c) => {
  const n = quedan.get(nombre(c)) ?? 0;
  if (n > 0) quedan.set(nombre(c), n - 1);
  return n === 0;
});

if (guardar) {
  if (nuevas.length) appendFileSync(lista, `${antes && !readFileSync(lista, 'utf8').endsWith('\n') ? '\n' : ''}${nuevas.join('\n')}\n`);
  console.log(`caen ${leida.caen.length}; añadidas a la lista, ${nuevas.length}; en total, ${(antes ?? []).length + nuevas.length}`);
  process.exit(0);
}
if (antes === null) mal(`no existe la lista ${lista}`);
for (const c of nuevas) console.log(`NUEVA: ${c}`);
const ademas = renglones.slice(leida.fin + 1).filter((l) => l.trim());
if (ademas.length) console.log(`Además, la suite dice:\n${ademas.slice(-15).join('\n')}`);
console.log(`caen ${leida.caen.length}: ${leida.caen.length - nuevas.length} de la lista y ${nuevas.length} nuevas`);
process.exit(nuevas.length ? 1 : 0);
