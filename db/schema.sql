-- Schema do ranking. Idempotente: pode rodar mais de uma vez (npm run db:setup).

-- Melhor resultado por Nick normalizado.
CREATE TABLE IF NOT EXISTS shipdead_leaderboard (
  nick_key    VARCHAR(64) PRIMARY KEY,
  nickname    VARCHAR(32) NOT NULL,
  class_id    VARCHAR(16) NOT NULL,
  cycle       SMALLINT    NOT NULL CHECK (cycle BETWEEN 1 AND 9999),
  rooms       SMALLINT    NOT NULL CHECK (rooms BETWEEN 0 AND 999),
  level       SMALLINT    NOT NULL CHECK (level BETWEEN 1 AND 999),
  rank_score  BIGINT      NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS shipdead_leaderboard_rank_order
  ON shipdead_leaderboard (rank_score DESC, updated_at ASC, nick_key ASC);

-- Histórico de partidas, deduplicado pelo UUID da partida; alimenta as estatísticas por classe.
CREATE TABLE IF NOT EXISTS shipdead_runs (
  run_id      UUID        PRIMARY KEY,
  class_id    VARCHAR(16) NOT NULL,
  cycle       SMALLINT    NOT NULL CHECK (cycle BETWEEN 1 AND 9999),
  rooms       SMALLINT    NOT NULL CHECK (rooms BETWEEN 0 AND 999),
  level       SMALLINT    NOT NULL CHECK (level BETWEEN 1 AND 999),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS shipdead_runs_class_history
  ON shipdead_runs (class_id, created_at);
