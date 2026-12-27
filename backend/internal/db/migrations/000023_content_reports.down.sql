DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM prayer_request_updates WHERE hidden_at IS NOT NULL) THEN
  RAISE EXCEPTION 'Review hidden updates before rollback';
 END IF;
END $$;
DROP TABLE content_reports;
DROP TABLE report_reviewers;
ALTER TABLE prayer_request_updates DROP COLUMN hidden_at;
