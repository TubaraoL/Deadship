// A prateleira das lojas, do baú e da cama: uma grade de peças e a ficha da que está escolhida.
import { itemIconHTML, spriteURL } from '../art/canvas.js';
import { MK, SLN, fxHTML, mdesc } from '../data/items.js';
import { TIER_NAMES } from '../forge.js';
import { G } from '../state.js';

export const COIN = '<i class="coin"></i>';
export const iconOf = (it) => (it.sl ? itemIconHTML(it) : it.sp ? `<img class="ico" src="${spriteURL(it.sp)}" alt="">` : `<span class="emo">${it.ic}</span>`);
export const tierOf = (it) => TIER_NAMES[it.tier || 'inicial'];
// O que muda em relação ao item em uso: verde o que ganha, vermelho o que perde.
export function diffHTML(it) {
  const old = G.h.eq[it.sl], keys = [...new Set([...Object.keys(it.m), ...Object.keys(old ? old.m : {})])], num = (x, k) => (x && Number(x.m[k])) || 0;
  const l = keys.map((k) => [k, num(it, k) - num(old, k)]).filter(([, v]) => v).map(([k, v]) => `<i class="${v > 0 ? 'up' : 'dn'}">${v > 0 ? '+' : '−'}${Math.abs(v)} ${k === 'revive' ? '% da vida ao renascer' : MK[k]}</i>`);
  return `<small class="diff"><u>${old ? 'troca:' : 'espaço vazio:'}</u> ${l.join(' ') || 'mesmos números'}${old && fxHTML(old) ? ' <i class="dn">perde o efeito</i>' : ''}</small>`;
}
// `tag` é o que vai escrito embaixo da peça (o preço, por exemplo).
export const pieceHTML = (it, i, { on, tag = '', dim, mark, act = '' } = {}) => `<button type="button" class="piece${on ? ' on' : ''}${dim ? ' dim' : ''}${mark ? ' mark' : ''}" ${act} data-id="${i}" data-i="${i}" data-sound="ui-aba" aria-label="${it.n}"${on ? ' aria-pressed="true"' : ''}>${iconOf(it)}<b>${tag}</b></button>`;
export const sheetHTML = (it, text, extra = '') => `<div class="sheet"><div class="top">${iconOf(it)}<div><b class="n">${it.n}</b><small class="tier">${it.sl ? `${SLN[it.sl]} · ${tierOf(it)}` : 'Consumível'}</small></div></div><p>${text || mdesc(it) + fxHTML(it)}</p>${extra}</div>`;
