package repositories

import (
	"context"
	"github.com/google/uuid"
	"os"
	"testing"
)

func TestReports(t *testing.T) {
	r, admin, user, group := testCommunity(t)
	ctx := context.Background()
	exec := func(sql string, args ...any) {
		if _, e := r.db.Exec(ctx, sql, args...); e != nil {
			t.Fatal(e)
		}
	}
	b, e := os.ReadFile("../db/migrations/000023_content_reports.up.sql")
	if e != nil {
		t.Fatal(e)
	}
	exec(string(b))
	reviewer, req, upd := uuid.NewString(), uuid.NewString(), uuid.NewString()
	exec("INSERT INTO users(id,email,display_name) VALUES($1,'c@example.org','C')", reviewer)
	exec("INSERT INTO prayer_requests(id,author_id,title,body,category,visibility,status) VALUES($1,$2,'title','body','OTHER','PUBLIC','ACTIVE')", req, admin)
	exec("INSERT INTO prayer_request_groups VALUES($1,$2,now())", req, group)
	exec("INSERT INTO prayer_request_updates(id,prayer_request_id,author_id,body) VALUES($1,$2,$3,'update')", upd, req, admin)
	exec("INSERT INTO report_reviewers VALUES($1),($2)", admin, user)
	report := func(id string) error { return r.ReportContent(ctx, user, req, id, "privacy") }
	if e := report(""); e != ErrReportUnavailable {
		t.Fatal(e)
	}
	exec("INSERT INTO report_reviewers VALUES($1)", reviewer)
	exec("UPDATE prayer_requests SET visibility='PRIVATE'")
	if e := report(""); e != ErrReportUnavailable {
		t.Fatal(e)
	}
	exec("UPDATE prayer_requests SET visibility='PUBLIC'")
	if e := report(uuid.NewString()); e != ErrReportUnavailable {
		t.Fatal(e)
	}
	if e := report(upd); e != nil {
		t.Fatal(e)
	}
	if e := report(upd); e != ErrReportUnavailable {
		t.Fatal(e)
	}
	if items, e := r.Reports(ctx, admin); e != nil || len(items) != 0 {
		t.Fatal(items, e)
	}
	get := func() Report {
		items, e := r.Reports(ctx, reviewer)
		if e != nil || len(items) != 1 {
			t.Fatal(items, e)
		}
		return items[0]
	}
	item := get()
	if item.Content != "update" {
		t.Fatal(item)
	}
	resolve := func(actor string, i Report) error { return r.ResolveReport(ctx, actor, i.ID, "hide", i.Version) }
	if e := resolve(admin, item); e != ErrReportUnavailable {
		t.Fatal(e)
	}
	if e := resolve(reviewer, item); e != nil {
		t.Fatal(e)
	}
	if e := report(upd); e != ErrReportUnavailable {
		t.Fatal(e)
	}
	if e := report(""); e != nil {
		t.Fatal(e)
	}
	item = get()
	exec("UPDATE prayer_requests SET body='new'")
	if e := resolve(reviewer, item); e != ErrReportUnavailable {
		t.Fatal(e)
	}
	if e := resolve(reviewer, get()); e != nil {
		t.Fatal(e)
	}
	if items, e := r.Reports(ctx, reviewer); e != nil || len(items) != 0 {
		t.Fatal(items, e)
	}
}
