package repositories

import (
	"context"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
	"os"
	"strings"
	"testing"
)

func testCommunity(t *testing.T) (*PostgresRepository, string, string, string) {
	t.Helper()
	socket := os.Getenv("CREO_TEST_SOCKET")
	if !strings.HasPrefix(socket, "/") {
		t.Skip("set CREO_TEST_SOCKET to a disposable local Postgres socket")
	}
	ctx := context.Background()
	schema := "test_" + strings.ReplaceAll(uuid.NewString(), "-", "")
	pool, err := pgxpool.New(ctx, "host="+socket+" dbname=postgres search_path="+schema)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { pool.Exec(ctx, "DROP SCHEMA "+schema+" CASCADE"); pool.Close() })
	exec := func(sql string, args ...any) {
		if _, err := pool.Exec(ctx, sql, args...); err != nil {
			t.Fatal(err)
		}
	}
	exec("CREATE SCHEMA " + schema)
	for _, name := range []string{"000001_init", "000002_social", "000006_tradition", "000010_notifications_align", "000011_user_blocks", "000022_group_invites"} {
		b, err := os.ReadFile("../db/migrations/" + name + ".up.sql")
		if err != nil {
			t.Fatal(err)
		}
		exec(string(b))
	}
	admin, guest, g := uuid.NewString(), uuid.NewString(), uuid.NewString()
	exec("INSERT INTO users(id,email,display_name) VALUES($1,'a@example.org','A'),($2,'b@example.org','B')", admin, guest)
	exec("INSERT INTO groups(id,name,created_by,join_policy) VALUES($1,'Test',$2,'INVITE_ONLY')", g, admin)
	exec("INSERT INTO group_memberships(group_id,user_id,role) VALUES($1,$2,'ADMIN')", g, admin)
	return NewPostgresRepository(pool), admin, guest, g
}
func TestInvites(t *testing.T) {
	r, admin, user, g := testCommunity(t)
	ctx := context.Background()
	if _, e := r.ManageInvites(ctx, user, g, "x", ""); e != ErrGroupAdminRequired {
		t.Fatal(e)
	}
	create := func(token string) string {
		items, e := r.ManageInvites(ctx, admin, g, token, "")
		if e != nil {
			t.Fatal(e)
		}
		return items[0].ID
	}
	id := create("expired")
	if _, e := r.db.Exec(ctx, "UPDATE group_invites SET expires_at=now() WHERE id=$1", id); e != nil {
		t.Fatal(e)
	}
	id = create("revoked")
	if _, e := r.ManageInvites(ctx, admin, g, "", id); e != nil {
		t.Fatal(e)
	}
	for _, key := range []string{"expired", "revoked", "missing"} {
		if _, e := r.RedeemInvite(ctx, user, key, true); e != ErrInviteUnavailable {
			t.Fatal(key, e)
		}
	}
	create("ok")
	if name, e := r.RedeemInvite(ctx, user, "ok", false); e != nil || name != "Test" {
		t.Fatal(e)
	}
	if _, e := r.RedeemInvite(ctx, user, "ok", true); e != nil {
		t.Fatal(e)
	}
	if _, e := r.RedeemInvite(ctx, user, "ok", true); e != ErrInviteUnavailable {
		t.Fatal(e)
	}
	var req string
	if e := r.db.QueryRow(ctx, "SELECT id::text FROM group_join_requests WHERE status='PENDING' AND NOT EXISTS (SELECT 1 FROM group_memberships WHERE user_id=$1)", user).Scan(&req); e != nil {
		t.Fatal(e)
	}
	if e := r.ApproveGroupJoinRequest(ctx, admin, g, req); e != nil {
		t.Fatal(e)
	}
	if _, e := r.db.Exec(ctx, "UPDATE group_memberships SET deleted_at=now() WHERE user_id=$1", user); e != nil {
		t.Fatal(e)
	}
	if _, e := r.RedeemInvite(ctx, user, "ok", true); e != ErrInviteUnavailable {
		t.Fatal(e)
	}
}
