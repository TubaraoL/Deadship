/// <reference types="node" />
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import { nickKey, rankScore, type ScoreSubmission } from './score.js';

export type LeaderboardEntry = {
  nickname: string;
  classId: string;
  cycle: number;
  rooms: number;
  level: number;
  updatedAt: string;
};

export type ClassStats = {
  classId: string;
  runs: number;
  avgCycle: string;
  bestCycle: number;
  avgRooms: string;
};

export type Leaderboard = {
  entries: LeaderboardEntry[];
  total: number;
  classStats: ClassStats[];
};

export interface RankingRepository {
  getLeaderboard(limit: number): Promise<Leaderboard>;
  saveRun(run: ScoreSubmission): Promise<void>;
}

export class DatabaseUnavailableError extends Error {
  constructor() {
    super('database_unavailable');
  }
}

export function neonRepository(url = process.env.DATABASE_URL): RankingRepository {
  let sql: NeonQueryFunction<false, false> | undefined;
  const db = () => {
    if (!url) throw new DatabaseUnavailableError();
    return (sql ??= neon(url));
  };

  return {
    async getLeaderboard(limit) {
      const sql = db();
      const [countRows, entries, classStats] = await sql.transaction([
        sql`SELECT COUNT(*)::int AS total FROM shipdead_leaderboard`,
        sql`SELECT nickname, class_id AS "classId", cycle, rooms, level,
              to_char(updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS "updatedAt"
            FROM shipdead_leaderboard
            ORDER BY rank_score DESC, updated_at ASC, nick_key ASC
            LIMIT ${limit}`,
        sql`SELECT class_id AS "classId", COUNT(*)::int AS runs,
              ROUND(AVG(cycle), 1)::text AS "avgCycle", MAX(cycle) AS "bestCycle",
              ROUND(AVG(rooms), 1)::text AS "avgRooms"
            FROM shipdead_runs
            GROUP BY class_id
            ORDER BY AVG(cycle) DESC, MAX(cycle) DESC, class_id ASC`,
      ], { readOnly: true });
      return {
        total: Number(countRows[0]?.total ?? 0),
        entries: entries as LeaderboardEntry[],
        classStats: classStats as ClassStats[],
      };
    },

    async saveRun(run) {
      const sql = db();
      // runId repetido é ignorado; o ranking só troca o recorde do Nick se o novo for estritamente maior.
      await sql.transaction([
        sql`INSERT INTO shipdead_runs (run_id, class_id, cycle, rooms, level)
            VALUES (${run.runId}, ${run.classId}, ${run.cycle}, ${run.rooms}, ${run.level})
            ON CONFLICT (run_id) DO NOTHING`,
        sql`INSERT INTO shipdead_leaderboard AS l (nick_key, nickname, class_id, cycle, rooms, level, rank_score)
            VALUES (${nickKey(run.nickname)}, ${run.nickname}, ${run.classId}, ${run.cycle}, ${run.rooms}, ${run.level}, ${rankScore(run)})
            ON CONFLICT (nick_key) DO UPDATE SET
              nickname = EXCLUDED.nickname,
              class_id = EXCLUDED.class_id,
              cycle = EXCLUDED.cycle,
              rooms = EXCLUDED.rooms,
              level = EXCLUDED.level,
              rank_score = EXCLUDED.rank_score,
              updated_at = now()
            WHERE EXCLUDED.rank_score > l.rank_score`,
      ]);
    },
  };
}
