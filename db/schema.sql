-- Execute uma vez no editor SQL do seu banco Neon. Pode ser repetido com segurança.
CREATE TABLE IF NOT EXISTS arena_settings (
  key text PRIMARY KEY,
  value text NOT NULL
);
CREATE TABLE IF NOT EXISTS arena_players (
  id text PRIMARY KEY,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 36),
  position text NOT NULL,
  country text NOT NULL DEFAULT 'BR',
  photo text NOT NULL DEFAULT '',
  photo_bytes bytea,
  token text NOT NULL UNIQUE,
  created bigint NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS arena_players_photo_unique ON arena_players(photo) WHERE photo <> '';
CREATE TABLE IF NOT EXISTS arena_votes (
  voter text NOT NULL REFERENCES arena_players(id) ON DELETE CASCADE,
  target text NOT NULL REFERENCES arena_players(id) ON DELETE CASCADE,
  answers jsonb NOT NULL,
  created bigint NOT NULL,
  PRIMARY KEY (voter, target),
  CHECK (voter <> target)
);
CREATE INDEX IF NOT EXISTS arena_votes_target_idx ON arena_votes(target);
CREATE TABLE IF NOT EXISTS arena_login_limits (
  key text PRIMARY KEY,
  count integer NOT NULL,
  expires bigint NOT NULL
);
