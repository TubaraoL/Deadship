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
