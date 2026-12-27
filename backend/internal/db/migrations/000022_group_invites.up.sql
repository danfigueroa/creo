CREATE TABLE group_invites (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 group_id uuid NOT NULL REFERENCES groups(id),
 issuer uuid NOT NULL REFERENCES users(id),
 token_hash bytea UNIQUE NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL DEFAULT now() + interval '48 hours',
 revoked_at timestamptz,
 used_at timestamptz
);
ALTER TABLE group_invites ENABLE ROW LEVEL SECURITY;
CREATE INDEX group_invites_recent ON group_invites (group_id, created_at DESC);
