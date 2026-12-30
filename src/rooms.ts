/// <reference types="node" />
import { randomBytes, randomInt } from 'node:crypto';
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import { z } from 'zod';
import { DatabaseUnavailableError } from './db.js';

// Salas de encontro do coop P2P: quem cria deixa a oferta de conexão, quem entra deixa a resposta, e daí em diante os aparelhos
// conversam direto. Nada da partida passa por aqui.
export const ROOM_ERROR = 'Código não encontrado. Confira com quem criou a sala.';
export const FULL_ERROR = 'Muitas salas abertas agora. Tente de novo em alguns minutos.';
export const CODE = /^[A-HJ-NP-Z2-9]{5}$/;
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem I, O, 0 e 1, que se confundem na hora de ditar
const LIFE_MIN = 10;
const MAX_ROOMS = 500;
const TRIES = 5;

export const sdpSchema = z.object({ sdp: z.string().max(12_000).startsWith('v=0') });

export interface RoomRepository {
  /** Abre uma sala e devolve o código e a chave de quem criou; null se há salas demais. */
  open(offer: string): Promise<{ code: string; key: string } | null>;
  /** A oferta de uma sala que ainda espera alguém. */
  offer(code: string): Promise<string | null>;
  /** Entra na sala. false se ela não existe mais ou já tem alguém. */
  answer(code: string, answer: string): Promise<boolean>;
  /** O que quem criou espera. Ao entregar a resposta, a sala é apagada. */
  pickUp(code: string, key: string): Promise<{ open: boolean; answer: string | null }>;
}

const newCode = () => Array.from({ length: 5 }, () => LETTERS[randomInt(LETTERS.length)]).join('');
const newKey = () => randomBytes(16).toString('hex');

export function neonRooms(url = process.env.DATABASE_URL): RoomRepository {
  let sql: NeonQueryFunction<false, false> | undefined;
  const db = () => {
    if (!url) throw new DatabaseUnavailableError();
    return (sql ??= neon(url));
  };

  return {
    async open(offer) {
      const sql = db(), key = newKey();
      for (let i = 0; i < TRIES; i++) {
        const code = newCode();
        const [, rows] = await sql.transaction([
          sql`DELETE FROM shipdead_coop_rooms WHERE created_at < now() - make_interval(mins => ${LIFE_MIN})`,
          sql`INSERT INTO shipdead_coop_rooms (code, host_key, offer)
              SELECT ${code}, ${key}, ${offer}
              WHERE (SELECT COUNT(*) FROM shipdead_coop_rooms) < ${MAX_ROOMS}
              ON CONFLICT (code) DO NOTHING
              RETURNING code`,
        ]);
        if (rows.length) return { code, key };
      }
      return null;
    },

    async offer(code) {
      const rows = await db()`SELECT offer FROM shipdead_coop_rooms
        WHERE code = ${code} AND answer IS NULL AND created_at > now() - make_interval(mins => ${LIFE_MIN})`;
      return (rows[0]?.offer as string | undefined) ?? null;
    },

    async answer(code, answer) {
      const rows = await db()`UPDATE shipdead_coop_rooms SET answer = ${answer}
        WHERE code = ${code} AND answer IS NULL AND created_at > now() - make_interval(mins => ${LIFE_MIN})
        RETURNING code`;
      return rows.length > 0;
    },

    async pickUp(code, key) {
      const sql = db();
      const [done, waiting] = await sql.transaction([
        sql`DELETE FROM shipdead_coop_rooms WHERE code = ${code} AND host_key = ${key} AND answer IS NOT NULL RETURNING answer`,
        sql`SELECT 1 FROM shipdead_coop_rooms
            WHERE code = ${code} AND host_key = ${key} AND created_at > now() - make_interval(mins => ${LIFE_MIN})`,
      ]);
      const answer = (done[0]?.answer as string | undefined) ?? null;
      return { open: answer !== null || waiting.length > 0, answer };
    },
  };
}

/** As mesmas regras na memória: para os testes e para o servidor local sem banco. Na Vercel não serve, porque cada instância tem a sua. */
export function memoryRooms(now: () => number = Date.now): RoomRepository {
  const rooms = new Map<string, { key: string; offer: string; answer: string | null; at: number }>();
  const live = (code: string) => {
    const room = rooms.get(code);
    return room && now() - room.at < LIFE_MIN * 60_000 ? room : null;
  };
  return {
    async open(offer) {
      for (const code of rooms.keys()) if (!live(code)) rooms.delete(code);
      if (rooms.size >= MAX_ROOMS) return null;
      let code = newCode();
      while (rooms.has(code)) code = newCode();
      const key = newKey();
      rooms.set(code, { key, offer, answer: null, at: now() });
      return { code, key };
    },
    async offer(code) {
      const room = live(code);
      return room && room.answer === null ? room.offer : null;
    },
    async answer(code, answer) {
      const room = live(code);
      if (!room || room.answer !== null) return false;
      room.answer = answer;
      return true;
    },
    async pickUp(code, key) {
      const room = live(code);
      if (!room || room.key !== key) return { open: false, answer: null };
      if (room.answer !== null) rooms.delete(code);
      return { open: true, answer: room.answer };
    },
  };
}
