CREATE TABLE IF NOT EXISTS contatos (
  email TEXT PRIMARY KEY NOT NULL CHECK (length(email) <= 254),
  origem TEXT NOT NULL,
  aviso TEXT NOT NULL,
  criado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX IF NOT EXISTS contatos_criado_em ON contatos (criado_em);
