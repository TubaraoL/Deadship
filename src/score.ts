import { z } from 'zod';

export const CLASS_IDS = ['warrior', 'mage', 'archer', 'assassin', 'bard', 'ladino'] as const;

export const NICKNAME_ERROR = 'Use um Nick de 2 a 16 caracteres: letras, números, espaço, ponto, hífen e sublinhado.';
export const RESULT_ERROR = 'Resultado inválido.';

const RUN_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const NICK_CHARS = /^[\p{L}\p{N}_. -]+$/u;

export function normalizeNickname(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const nickname = value.normalize('NFKC').trim().replace(/\s+/g, ' ');
  const length = [...nickname].length;
  if (length < 2 || length > 16 || !NICK_CHARS.test(nickname)) return null;
  return nickname;
}

export const scoreSchema = z.object({
  nickname: z.unknown().transform((value, ctx) => {
    const nickname = normalizeNickname(value);
    if (!nickname) {
      ctx.addIssue({ code: 'custom', message: NICKNAME_ERROR });
      return z.NEVER;
    }
    return nickname;
  }),
  classId: z.enum(CLASS_IDS),
  cycle: z.number().int().min(1).max(9999),
  rooms: z.number().int().min(0).max(999),
  level: z.number().int().min(1).max(999),
  runId: z.string().regex(RUN_ID).transform((id) => id.toLowerCase()),
});

export type ScoreSubmission = z.output<typeof scoreSchema>;

/** Chave de unicidade do ranking: o mesmo Nick em maiúsculas/minúsculas conta como um só. */
export function nickKey(nickname: string): string {
  return nickname.normalize('NFKC').toLocaleLowerCase('pt-BR');
}

/** Ordenação do ranking: andar (cycle) > salas limpas > nível. */
export function rankScore({ cycle, rooms, level }: Pick<ScoreSubmission, 'cycle' | 'rooms' | 'level'>): number {
  return cycle * 1_000_000 + rooms * 1_000 + level;
}
