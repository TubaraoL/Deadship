import assert from 'node:assert/strict';
import test from 'node:test';

const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);

test('portas: cada tipo de sala tem um desenho próprio no navio e na ilha, dentro do tamanho, e só a trancada não abre', async () => {
  const { DOOR_KINDS, doorSize, drawDoor } = await load('art/doors.js'), { themeAt } = await load('theme.js');
  for (const place of [1, 2]) for (const level of [0, 0.5, 1]) {
    const seen = new Set<string>(), th = themeAt(level, place);
    const paint = (kind: string, open: boolean) => { const [w, h] = doorSize(kind, place), cells: Record<string, string> = {}; drawDoor((x: number, y: number, a: number, b: number, c: string) => { assert.match(c, /^#[0-9a-f]{6}$/i); for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) { assert.ok(i >= -1 && j >= -1 && i <= w + 1 && j <= h, `${kind} ${place}: ${i},${j}`); cells[i + ',' + j] = c; } }, kind, open, th); return JSON.stringify(cells); };
    for (const kind of DOOR_KINDS) { const shut = paint(kind, false), open = paint(kind, true); seen.add(shut); assert.equal(shut === open, kind === 'locked', `${kind} ${place}`); }
    assert.equal(seen.size, DOOR_KINDS.length);
  }
});
