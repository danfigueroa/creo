package repositories

import (
	"context"
	"errors"
	"github.com/jackc/pgx/v5"
)

type Report struct {
	ID       string `json:"id"`
	Reason   string `json:"reason"`
	Content  string `json:"content"`
	IsUpdate bool   `json:"isUpdate"`
	Version  string `json:"version"`
}
type ReportStore interface {
	ReportContent(context.Context, string, string, string, string) error
	Reports(context.Context, string) ([]Report, error)
	ResolveReport(context.Context, string, string, string, string) error
}

var ErrReportUnavailable = errors.New("report unavailable")

// Reviewers are appointed separately. A group role never grants access.
const reviewerEligible = `rv.user_id NOT IN (pr.author_id,cr.reporter)
 AND NOT EXISTS (SELECT 1 FROM prayer_request_groups pg JOIN group_memberships gm ON gm.group_id=pg.group_id
 WHERE pg.prayer_request_id=pr.id AND gm.user_id=rv.user_id AND gm.deleted_at IS NULL AND gm.role IN ('ADMIN','MODERATOR'))`

func (r *PostgresRepository) ReportContent(ctx context.Context, user, request, update, reason string) error {
	tag, err := r.db.Exec(ctx, `
 WITH cr AS (SELECT $1::uuid AS reporter)
 INSERT INTO content_reports(request_id,update_id,reporter,reason)
 SELECT pr.id,NULLIF($3,'')::uuid,cr.reporter,$4 FROM prayer_requests pr CROSS JOIN cr
 WHERE pr.id=$2 AND pr.author_id<>cr.reporter AND `+prayerRequestVisibleTo("cr.reporter")+`
 AND ($3='' OR EXISTS(SELECT 1 FROM prayer_request_updates u WHERE u.id=NULLIF($3,'')::uuid AND u.prayer_request_id=pr.id AND u.hidden_at IS NULL))
 AND EXISTS (SELECT 1 FROM report_reviewers rv JOIN users a ON a.id=rv.user_id AND a.deleted_at IS NULL WHERE `+reviewerEligible+`)
 ON CONFLICT DO NOTHING`, user, request, update, reason)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrReportUnavailable
	}
	return nil
}

var reportScope = ` FROM content_reports cr JOIN prayer_requests pr ON pr.id=cr.request_id
 LEFT JOIN prayer_request_updates u ON u.id=cr.update_id
 JOIN report_reviewers rv ON rv.user_id=$1
 JOIN users a ON a.id=rv.user_id AND a.deleted_at IS NULL
 WHERE cr.decision IS NULL AND pr.status='ACTIVE' AND u.hidden_at IS NULL AND ` + reviewerEligible + `
 AND ` + prayerRequestVisibleTo("cr.reporter")

func (r *PostgresRepository) Reports(ctx context.Context, user string) ([]Report, error) {
	rows, err := r.db.Query(ctx, `SELECT cr.id::text,cr.reason,coalesce(u.body,pr.title||E'\n'||pr.body),u.id IS NOT NULL,pr.xmin::text`+reportScope+` ORDER BY cr.created_at LIMIT 50`, user)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	items := []Report{}
	for rows.Next() {
		var i Report
		if err := rows.Scan(&i.ID, &i.Reason, &i.Content, &i.IsUpdate, &i.Version); err != nil {
			return nil, err
		}
		items = append(items, i)
	}
	return items, rows.Err()
}
func (r *PostgresRepository) ResolveReport(ctx context.Context, user, id, decision, version string) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	var req string
	var update *string
	err = tx.QueryRow(ctx, `SELECT pr.id::text,u.id::text`+reportScope+` AND cr.id=$2 AND pr.xmin::text=$3 FOR UPDATE OF cr,pr`, user, id, version).Scan(&req, &update)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrReportUnavailable
	}
	if err != nil {
		return err
	}
	if decision == "hide" {
		if update != nil {
			_, err = tx.Exec(ctx, "UPDATE prayer_request_updates SET hidden_at=now() WHERE id=$1", *update)
		} else {
			_, err = tx.Exec(ctx, "UPDATE prayer_requests SET status='REMOVED',updated_at=now() WHERE id=$1", req)
		}
		if err != nil {
			return err
		}
	}
	_, err = tx.Exec(ctx, "UPDATE content_reports SET decision=$1,reviewer=$2,reviewed_at=now() WHERE id=$3", decision, user, id)
	if err != nil {
		return err
	}
	return tx.Commit(ctx)
}
