// Lo que esta variante no puede perder al traer una versión nueva de la casa. `node --test pruebas/duet.test.mjs`, sin instalar nada.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { test } from 'node:test';

const RAIZ = resolve(import.meta.dirname, '..');
const leer = (...ruta) => readFileSync(join(RAIZ, ...ruta), 'utf8');
const papeles = ['skills', 'agents'].flatMap((d) => readdirSync(join(RAIZ, d), { recursive: true })
  .filter((f) => f.endsWith('.md')).map((f) => join(d, f))).concat('reglas.md', 'duet.md');

test('no hay carpeta bin/: claude.ai no instalaría el plugin', () => assert.equal(existsSync(join(RAIZ, 'bin')), false));

test('cada skill lee duet.md', () => {
  for (const s of readdirSync(join(RAIZ, 'skills'))) assert.match(leer('skills', s, 'SKILL.md'), /\$\{CLAUDE_PLUGIN_ROOT\}\/duet\.md/, s);
});

test('las rutas del plugin que nombran los papeles existen', () => {
  for (const p of papeles) {
    for (const [, ruta] of leer(p).matchAll(/\$\{CLAUDE_PLUGIN_ROOT\}\/([\w./-]*[\w/])/g)) assert.ok(existsSync(join(RAIZ, ruta)), `${p}: ${ruta}`);
  }
});

test('el plugin se llama casa, y su marketplace no es el de la casa del equipo', () => {
  assert.equal(JSON.parse(leer('.claude-plugin', 'plugin.json')).name, 'casa');
  assert.equal(JSON.parse(leer('.claude-plugin', 'marketplace.json')).name, 'casa-duet');
});

test('en un repo como los de Duet: el registro ignorado se guarda sin la salida de la suite, y la limpieza borra lo de la obra', () => {
  const base = mkdtempSync(join(tmpdir(), 'casa-duet-'));
  const repo = join(base, 'juguete');
  const obra = '.casa/obras/2027-01-15-prueba';
  const sobra = join(tmpdir(), `casa-${basename(repo)}--2027-01-15-prueba`);
  const git = (...a) => execFileSync('git', ['-c', 'user.name=p', '-c', 'user.email=p@p.invalid', '-c', 'commit.gpgsign=false', ...a], { cwd: repo, encoding: 'utf8' });
  try {
    mkdirSync(join(repo, obra), { recursive: true });
    git('init', '-q');
    writeFileSync(join(repo, '.gitignore'), '.casa/obras/\n');
    writeFileSync(join(repo, obra, 'progress.md'), '## T1: prueba\n');
    writeFileSync(join(repo, obra, 'T1-suite.txt'), 'EXIT=0\n');
    // La orden sale de duet.md, tal cual, con la carpeta puesta.
    const orden = /`(git add -f [^`]+)`/.exec(leer('duet.md'))[1].replaceAll('<carpeta>', obra);
    execFileSync('bash', ['-c', orden], { cwd: repo });
    assert.equal(git('diff', '--cached', '--name-only').trim(), `${obra}/progress.md`);
    git('commit', '-q', '-m', 'casa: registro');

    mkdirSync(sobra);
    writeFileSync(join(sobra, 'x.txt'), 'x');
    const limpia = spawnSync(process.execPath, [join(RAIZ, 'guiones', 'casa-limpiar.mjs'), '--obra', join(repo, obra), '--borrar'], { cwd: repo, encoding: 'utf8' });
    assert.equal(limpia.status, 0, limpia.stdout + limpia.stderr);
    assert.equal(existsSync(sobra), false);
  } finally {
    rmSync(base, { recursive: true, force: true });
    rmSync(sobra, { recursive: true, force: true });
  }
});

test('casa-coste sin transcripciones sale 2 y lo dice, como cuenta duet.md', () => {
  const config = mkdtempSync(join(tmpdir(), 'casa-duet-'));
  const r = spawnSync(process.execPath, [join(RAIZ, 'guiones', 'casa-coste.mjs')], { cwd: config, encoding: 'utf8', env: { ...process.env, CLAUDE_CONFIG_DIR: config } });
  rmSync(config, { recursive: true, force: true });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /no hay transcripts/);
});

// casa-rojas: las que ya caían en este equipo. Un repo de juguete por prueba, con la salida como la deja `obra`: el commit, la suite y su EXIT.
const VITEST = (casos, { exit = 1, dicho = casos.length, detras = '', antes = '' } = {}) => [
  '0123456789abcdef0123456789abcdef01234567', antes,
  ...casos.map((c) => `\x1b[41m FAIL \x1b[49m ${c}\nAssertionError: expected 1 to be 2\n`),
  ` Test Files  ${new Set(casos.map((c) => c.split(' ')[0])).size} failed | 9 passed (10)`, `      Tests  ${dicho} failed | 80 passed (90)`,
  '   Start at  10:00:00', '   Duration  1.00s', detras, `EXIT=${exit}`, ''].join('\n');
function rojas(t, ...pasos) {
  const dir = mkdtempSync(join(tmpdir(), 'casa-duet-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  let r;
  for (const [salida, ...extra] of pasos) {
    writeFileSync(join(dir, 'suite.txt'), salida);
    r = spawnSync(process.execPath, [join(RAIZ, 'guiones', 'casa-rojas.mjs'), '--lista', join(dir, 'rojas.txt'), ...extra, join(dir, 'suite.txt')], { encoding: 'utf8' });
  }
  return { ...r, lista: existsSync(join(dir, 'rojas.txt')) ? readFileSync(join(dir, 'rojas.txt'), 'utf8') : null };
}
const [A, B, C] = ['pruebas/a.test.ts > caja > suma', 'pruebas/a.test.ts > caja > resta', 'pruebas/b.test.ts > abre'];

test('casa-rojas: si sólo cae lo de la lista sale 0; con una nueva sale 1 y la nombra', (t) => {
  const vale = rojas(t, [VITEST([A, C]), '--guardar'], [VITEST([C])]);
  assert.equal(vale.status, 0, vale.stdout + vale.stderr);
  const nueva = rojas(t, [VITEST([A, C]), '--guardar'], [VITEST([A, B, C])]);
  assert.equal(nueva.status, 1);
  assert.match(nueva.stdout, /NUEVA: pruebas\/a\.test\.ts > caja > resta/);
  assert.doesNotMatch(nueva.stdout, /NUEVA:.*suma/);
});

test('casa-rojas: --guardar junta dos pasadas y no pierde lo escrito a mano; repetir un caso cuenta', (t) => {
  const dos = rojas(t, [VITEST([A]), '--guardar'], [VITEST([C, C]), '--guardar']);
  assert.deepEqual(dos.lista.split('\n').filter((l) => l && !l.startsWith('#')).sort(), [A, C, C].sort());
  assert.equal(rojas(t, [VITEST([C]), '--guardar'], [VITEST([C, C])]).status, 1);
});

test('casa-rojas: un temporal con otro nombre es el mismo caso, y otro nombre corriente no', (t) => {
  const con = (x) => `pruebas/a.test.ts > entra en /tmp/suite-${x[0]}/caja-${x[1]}/repo y mira`;
  assert.equal(rojas(t, [VITEST([con(['4821', 'aB3xY9'])]), '--guardar'], [VITEST([con(['977', 'Zz81Qk'])])]).status, 0);
  assert.equal(rojas(t, [VITEST(['pruebas/a.test.ts > la caja-cerrar']), '--guardar'], [VITEST(['pruebas/a.test.ts > la caja-sellar'])]).status, 1);
});

test('casa-rojas: lo que no sabe leer entero no vale por verde', (t) => {
  const con = (salida) => rojas(t, [VITEST([A, B, C]), '--guardar'], [salida]);
  for (const [porque, salida] of [
    ['cuenta más de las que nombra', VITEST([A], { dicho: 2 })],
    ['se cortó', VITEST([A], { exit: 124 })],
    ['un error fuera de las pruebas', VITEST([A], { antes: '⎯⎯ Unhandled Errors ⎯⎯' })],
    ['sin EXIT', VITEST([A]).replace(/EXIT=.*/, '')],
    ['otra herramienta', 'abc\nBOOM\nEXIT=1\n'],
  ]) assert.equal(con(salida).status, 2, porque);
  assert.equal(con(VITEST([], { exit: 0 })).status, 0);
  assert.equal(rojas(t, [VITEST([A])]).status, 2, 'sin lista');
});

test('casa-rojas: enseña lo que la suite dice además de sus casos, y mira sólo el primer bloque', (t) => {
  const r = rojas(t, [VITEST([A]), '--guardar'], [VITEST([A], { detras: 'La cobertura baja del 80 %' }) + 'SOLAS: x\n1 passed\nEXIT=0\n']);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /La cobertura baja del 80 %/);
});

const deNode = (dir, cuerpo, informe) => {
  writeFileSync(join(dir, 'x.test.mjs'), `import { describe, test } from 'node:test'; ${cuerpo}`);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ['--test', `--test-reporter=${informe}`, 'x.test.mjs'], { cwd: dir, encoding: 'utf8', env });
  return `abc\n${r.stdout}${r.stderr}EXIT=${r.status}\n`;
};
const cae = (n) => `test('${n}', () => { throw new Error('no'); });`;

for (const informe of ['tap', 'spec']) {
  test(`casa-rojas: lee la salida de verdad de node --test, en ${informe}`, (t) => {
    const dir = mkdtempSync(join(tmpdir(), 'casa-duet-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const antes = deNode(dir, `describe('grupo', () => { ${cae('vieja')} }); test('bien', () => {});`, informe);
    assert.equal(rojas(t, [antes, '--guardar'], [antes]).status, 0);
    const r = rojas(t, [antes, '--guardar'], [deNode(dir, `describe('grupo', () => { ${cae('vieja')} }); ${cae('recien')}`, informe)]);
    assert.equal(r.status, 1, r.stderr);
    assert.match(r.stdout, /NUEVA:.*recien/);
    assert.doesNotMatch(r.stdout, /NUEVA:.*vieja/);
  });

  test(`casa-rojas: un fichero que no carga no va a la lista, en ${informe}`, (t) => {
    const dir = mkdtempSync(join(tmpdir(), 'casa-duet-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const r = rojas(t, [deNode(dir, "await import('./no-existe.mjs');", informe), '--guardar']);
    assert.equal(r.status, 2, r.stdout);
    assert.equal(r.lista, null);
  });
}

test('casa-rojas: en node --test, el padre de una prueba que cae no es otro caso', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'casa-duet-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const r = rojas(t, [deNode(dir, `test('padre', async (t) => { await t.test('hijo', () => { throw new Error('no'); }); });`, 'tap'), '--guardar']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.lista, /hijo\n$/);
  assert.doesNotMatch(r.lista, /padre/);
});

test('casa-rojas: en vitest, un fichero que no carga tampoco va a la lista', (t) => {
  assert.equal(rojas(t, [VITEST([A, 'pruebas/c.test.ts [ pruebas/c.test.ts ]'], { dicho: 1 }), '--guardar']).status, 2);
});
