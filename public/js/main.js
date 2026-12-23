// Entrada do jogo: carrega os módulos, liga os botões das janelas e abre a tela inicial.
import './util.js';
import './config.js';
import './art/sprites.js';
import './art/canvas.js';
import './data/foes.js';
import './data/items.js';
import './data/map.js';
import './data/classes.js';
import './data/cards.js';
import './dice.js';
import './state.js';
import './save.js';
import './areas.js';
import './arcade-floors.js';
import './arcade-map.js';
import './map.js';
import './combat.js';
import './level.js';
import './loot.js';
import './skills.js';
import './ai.js';
import './cards.js';
import './ranking.js';
import './pwa.js';
import './input.js';
import './theme.js';
import './render.js';
import './screens/nick.js';
import './screens/title.js';
import './screens/ranking.js';
import './screens/shop.js';
import './screens/deck.js';
import './screens/menu.js';
import './screens/hud.js';
import './screens/cutscene.js';
import './data/cutscenes.js';
import './data/scene-list.js';
import './story/difficulty.js';
import './story/loot.js';
import './story/map.js';
import './story/run.js';
import { loop } from './combat.js';
import { applyUpgrade } from './level.js';
import { R } from './screens/hud.js';
import { exitToTitle, menu } from './screens/menu.js';
import { closeRanking, openRanking } from './screens/ranking.js';
import { buy, eq, eqp, sell, sellList, shop, unq } from './screens/shop.js';
import { shiftClass, showTitle } from './screens/title.js';
import { G } from './state.js';
import { retryArc } from './story/run.js';

// As janelas do jogo são montadas como texto HTML e seus botões usam onclick="...".
// Dentro de módulos nada é global, então estas funções (e o estado G) precisam ser expostas em window.
Object.assign(window, { R, applyUpgrade, buy, closeRanking, eq, eqp, exitToTitle, loop, menu, openRanking, retryArc, sell, sellList, shiftClass, shop, showTitle, unq });
Object.defineProperty(window, 'G', { get: () => G, configurable: true });

showTitle();
