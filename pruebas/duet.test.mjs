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
