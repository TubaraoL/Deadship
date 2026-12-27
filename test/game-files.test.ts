/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? filesUnder(path) : [path];
  });
}
const gameFiles = [...filesUnder(join(pub, 'css')), ...filesUnder(join(pub, 'js'))];
const served = (path: string) => '/' + relative(pub, path).split('\\').join('/');

// O jogo só abre offline se o service worker guardar todos os arquivos dele na instalação.
test('o service worker lista todos os arquivos de /css e /js', () => {
  const sw = readFileSync(join(pub, 'sw.js'), 'utf8');
  const block = sw.match(/const GAME_FILES = \[([\s\S]*?)\];/);
  assert.ok(block, 'GAME_FILES não encontrado em public/sw.js');
  const listed = [...block[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).sort();
  assert.deepEqual(listed, gameFiles.map(served).sort());
});

test('todo import entre módulos do jogo aponta para um arquivo que existe', () => {
  for (const file of gameFiles.filter((f) => f.endsWith('.js'))) {
    for (const match of readFileSync(file, 'utf8').matchAll(/^import (?:[^'"]*from )?['"](.+?)['"];/gm)) {
      assert.ok(existsSync(resolve(dirname(file), match[1])), `${served(file)} importa ${match[1]}, que não existe`);
    }
  }
});

// Nome usado sem import só falha no navegador, na hora em que a linha roda. O compilador acha antes.
// Só entram os erros de ligação entre módulos; os avisos de tipo do código do jogo ficam de fora.
test('nenhum módulo do jogo usa nome sem import nem altera variável importada', () => {
  const linking = ['TS2304', 'TS2552', 'TS2305', 'TS2307', 'TS2614', 'TS2632', 'TS2588', 'TS2451', 'TS2300'];
  let output = '';
  try {
    output = execFileSync(
      'npx',
      ['tsc', '--ignoreConfig', '--noEmit', '--allowJs', '--checkJs', '--target', 'es2023', '--lib', 'es2023,dom,dom.iterable',
        '--module', 'esnext', '--moduleResolution', 'bundler', '--skipLibCheck', '--pretty', 'false', 'public/js/main.js'],
      { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    );
  } catch (error) {
    const failed = error as { stdout?: string; stderr?: string };
    output = (failed.stdout ?? '') + (failed.stderr ?? '');
  }
  assert.match(output, /public\/js\//, 'o compilador não analisou os módulos do jogo');
  const problems = output.split('\n').filter((line) => linking.some((code) => line.includes(`error ${code}:`)));
  assert.deepEqual(problems, []);
});

// Cenas de introdução e de transição: as folhas de quadros ficam em public/cenas e são geradas por tools/cenas.
test('toda cena tem a sua folha de quadros, está na lista do service worker e as sequências só usam cenas que existem', async () => {
  const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);
  const { SCENES } = await load('data/scene-list.js');
  const { SEQUENCES } = await load('data/cutscenes.js');
  const { MINI_IDS } = await load('data/foes.js');
  const files = readdirSync(join(pub, 'cenas')).filter((f) => f.endsWith('.png')).map((f) => `/cenas/${f}`).sort();
  assert.deepEqual(Object.keys(SCENES).map((id) => `/cenas/${id}.png`).sort(), files);
  const sw = readFileSync(join(pub, 'sw.js'), 'utf8');
  const block = sw.match(/const SCENE_FILES = \[([\s\S]*?)\];/);
  assert.ok(block, 'SCENE_FILES não encontrado em public/sw.js');
  assert.deepEqual([...block[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).sort(), files);
  for (const [id, scene] of Object.entries<any>(SCENES)) {
    assert.ok(scene.n > 0 && scene.cols > 0 && scene.loop >= 0 && scene.loop < scene.n, `${id}: quadros`);
    for (const actor of scene.atores) {
      assert.ok(['heroi', 'amigo1', 'amigo2', 'maga'].includes(actor.quem), `${id}: ator ${actor.quem}`);
      assert.equal(actor.luz.length, scene.n, `${id}: luz do ator em todos os quadros`);
    }
  }
  for (const [id, steps] of Object.entries<any>(SEQUENCES)) {
    assert.ok(steps.length > 0, id);
    for (const step of steps) assert.ok(SCENES[step.scene], `${id}: cena ${step.scene} não existe`);
  }
  // o jogo pede estas sequências pelo nome: a abertura, a do chefe e uma por miniboss
  for (const id of ['abertura', 'chefe', ...MINI_IDS.map((m: string) => `mini-${m}`)]) assert.ok(SEQUENCES[id], `falta a sequência ${id}`);
});

// Vila (Fase 8): os cenários são gerados por tools/vila; as falas e as entradas de cada lugar ficam em data/vila.js.
test('cada lugar da vila tem as suas imagens, um mapa inteiro e entradas em chão livre, com caminho até tudo que se usa', async () => {
  const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);
  const { PLACES } = await load('data/vila-places.js');
  const { CAT_AT, CORNER, FRIENDS, GENERAL_AT, GHOST_AT, GOALS, LINES, MAGE_AT, MERCHANT_AT, SMITH_AT, SPAWN } = await load('data/vila.js');
  const files = readdirSync(join(pub, 'vila')).filter((f) => f.endsWith('.png')).map((f) => `/vila/${f}`).sort();
  const expected = Object.entries<any>(PLACES).flatMap(([id, p]) => [`/vila/${id}.png`, `/vila/${id}-mov.png`, ...(p.frente ? [`/vila/${id}-frente.png`] : [])]).sort();
  assert.deepEqual(files, expected);
  const block = readFileSync(join(pub, 'sw.js'), 'utf8').match(/const VILA_FILES = \[([\s\S]*?)\];/);
  assert.ok(block, 'VILA_FILES não encontrado em public/sw.js');
  assert.deepEqual([...block[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).sort(), files);
  for (const [id, place] of Object.entries<any>(PLACES)) {
    assert.equal(place.mapa.length, 12, id);
    for (const row of place.mapa) assert.equal(row.length, 16, `${id}: ${row}`);
    const cell = (x: number, y: number) => place.mapa[y]?.[x] ?? '#', base = id.split('-')[0], people = ({ maga: [MAGE_AT, CAT_AT], praca: [GHOST_AT, ...FRIENDS.map((f: any) => f.at)], mercado: [SMITH_AT], patio: [GENERAL_AT, ...Object.values(CORNER)] } as any)[base]?.map((at: number[]) => at.join()) ?? [];
    for (const [from, at] of Object.entries<any>(SPAWN[base])) {
      assert.equal(cell(at[0], at[1]), '.', `${id}: quem vem de ${from} nasce em chão livre`);
      const seen = new Set([at.join()]), queue = [at], touched = new Set<string>();
      while (queue.length) {
        const [x, y] = queue.shift()!;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = [x + dx, y + dy], ch = cell(n[0], n[1]);
          if (ch !== '#' && ch !== '.') touched.add(ch);
          if (seen.has(n.join()) || people.includes(n.join()) || ch !== '.') continue;
          seen.add(n.join()); queue.push(n);
        }
      }
      const letters = new Set(place.mapa.join('').replace(/[#.]/g, ''));
      assert.deepEqual([...touched].sort(), [...letters].sort(), `${id}: dá para chegar a tudo vindo de ${from}`);
    }
  }
  for (const base of ['praca', 'mercado', 'patio', 'casa', 'maga']) for (const c of [1, 2]) assert.deepEqual(PLACES[`${base}-${c}`].mapa, PLACES[base].mapa, `${base}: a maldição muda o desenho, não o caminho`);
  const praca = PLACES.praca.mapa, patio = PLACES.patio.mapa;
  for (const [x, y] of [GENERAL_AT, ...Object.values<number[]>(CORNER)]) assert.equal(patio[y][x], '.', 'gente do pátio em chão livre');
  assert.equal(PLACES.mercado.mapa[SMITH_AT[1]][SMITH_AT[0]], '.');
  assert.equal(PLACES.mercado.mapa[MERCHANT_AT[1]][MERCHANT_AT[0]], 'V', 'o Seu Oscar fica atrás do balcão');
  assert.equal(praca[GHOST_AT[1]][GHOST_AT[0]], '.', 'o Fantasma em chão livre');
  for (const f of FRIENDS) assert.equal(praca[f.at[1]][f.at[0]], '.', f.id);
  for (const g of Object.values<any>(GOALS)) assert.ok(g.text && g.casa && g.praca && g.mercado && g.patio && g.maga);
  for (const [id, lines] of Object.entries<any>(LINES)) for (const l of Array.isArray(lines[0][0]) ? lines.flat() : lines) assert.ok(l.length === 2 && l[1], id);
});

test('as explicações dos moradores estão completas, e toda fala do General tem o trocadilho com o posto dele', async () => {
  const { CLASS_GUIDE, LINES, TOPICS } = await import(new URL('../public/js/data/vila.js', import.meta.url).href);
  const { OPEN_CLASSES } = await import(new URL('../public/js/data/classes.js', import.meta.url).href);
  const said: string[] = [];
  const add = (l: string[]) => { assert.ok(l.length === 2 && l[0] && l[1]); if (l[0] === 'General Lisado') said.push(l[1]); };
  for (const [id, list] of Object.entries<any>(TOPICS)) for (const t of list) { assert.ok(t.q && t.l.length, id); t.l.forEach(add); }
  for (const lines of Object.values<any>(LINES)) for (const l of Array.isArray(lines[0][0]) ? lines.flat() : lines) if (l[0]) add(l);
  assert.deepEqual(Object.keys(CLASS_GUIDE).sort(), [...OPEN_CLASSES].sort(), 'uma ficha por classe aberta');
  for (const g of Object.values<any>(CLASS_GUIDE)) { assert.ok(g.estilo && g.forte && g.fraco); said.push(g.fala); }
  for (const t of said) assert.match(t, /geral|generaliz/i);
});
