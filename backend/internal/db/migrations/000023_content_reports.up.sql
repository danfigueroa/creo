CREATE TABLE report_reviewers (
  user_id uuid PRIMARY KEY REFERENCES users(id)
);
ALTER TABLE report_reviewers ENABLE ROW LEVEL SECURITY;
ALTER TABLE prayer_request_updates ADD COLUMN hidden_at timestamptz;
CREATE TABLE content_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES prayer_requests(id) ON DELETE CASCADE,
  update_id uuid REFERENCES prayer_request_updates(id) ON DELETE CASCADE,
  reporter uuid NOT NULL REFERENCES users(id),
  reason text NOT NULL CHECK(reason IN ('privacy','abuse','fraud','other')),
  created_at timestamptz NOT NULL DEFAULT now(),
  decision text CHECK(decision IN ('keep','hide')),
  reviewer uuid REFERENCES users(id),
  reviewed_at timestamptz
);
ALTER TABLE content_reports ENABLE ROW LEVEL SECURITY;
CREATE UNIQUE INDEX report_pending ON content_reports(reporter,request_id,coalesce(update_id,request_id)) WHERE decision IS NULL;
CREATE INDEX report_queue ON content_reports(created_at) WHERE decision IS NULL;
