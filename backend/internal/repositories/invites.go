package repositories

import (
	"context"
	"crypto/sha256"
	"errors"
	"github.com/jackc/pgx/v5"
	"time"
)

type Invite struct {
	ID        string    `json:"id"`
	State     string    `json:"state"`
	ExpiresAt time.Time `json:"expiresAt"`
	Token     string    `json:"token,omitempty"`
}

type InviteStore interface {
	ManageInvites(context.Context, string, string, string, string) ([]Invite, error)
	RedeemInvite(context.Context, string, string, bool) (string, error)
}

var ErrInviteUnavailable = errors.New("invite unavailable")

func (r *PostgresRepository) ManageInvites(ctx context.Context, actor, group, token, revoke string) ([]Invite, error) {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback(ctx)
	var allowed bool
	err = tx.QueryRow(ctx, `SELECT true FROM groups g JOIN group_memberships m ON m.group_id=g.id
 WHERE g.id=$1 AND g.deleted_at IS NULL AND g.join_policy='INVITE_ONLY'
 AND m.user_id=$2 AND m.deleted_at IS NULL AND m.role='ADMIN' FOR SHARE`, group, actor).Scan(&allowed)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrGroupAdminRequired
	}
	if err != nil {
		return nil, err
	}
	if token != "" {
		hash := sha256.Sum256([]byte(token))
		var item Invite
		err = tx.QueryRow(ctx, `INSERT INTO group_invites(group_id,issuer,token_hash)
 VALUES($1,$2,$3) RETURNING id::text,expires_at`, group, actor, hash[:]).Scan(&item.ID, &item.ExpiresAt)
		if err != nil {
			return nil, err
		}
		item.Token = token
		item.State = "pending"
		return []Invite{item}, tx.Commit(ctx)
	}
	if revoke != "" {
		tag, err := tx.Exec(ctx, `UPDATE group_invites SET revoked_at=now() WHERE group_id=$1 AND id=$2 AND used_at IS NULL AND revoked_at IS NULL AND expires_at>now()`, group, revoke)
		if err != nil {
			return nil, err
		}
		if tag.RowsAffected() == 0 {
			return nil, ErrInviteUnavailable
		}
		return []Invite{}, tx.Commit(ctx)
	}
	rows, err := tx.Query(ctx, `SELECT id::text,expires_at,CASE WHEN used_at IS NOT NULL THEN 'used'
 WHEN revoked_at IS NOT NULL THEN 'revoked' WHEN expires_at<=now() THEN 'expired' ELSE 'pending' END
 FROM group_invites WHERE group_id=$1 ORDER BY created_at DESC`, group)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	items := []Invite{}
	for rows.Next() {
		var item Invite
		if err := rows.Scan(&item.ID, &item.ExpiresAt, &item.State); err != nil {
			return nil, err
		}
		items = append(items, item)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return items, tx.Commit(ctx)
}

func (r *PostgresRepository) RedeemInvite(ctx context.Context, user, token string, confirm bool) (string, error) {
	hash := sha256.Sum256([]byte(token))
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return "", err
	}
	defer tx.Rollback(ctx)
	var group, name string
	err = tx.QueryRow(ctx, `SELECT g.id::text,g.name FROM group_invites i JOIN groups g ON g.id=i.group_id
 JOIN group_memberships admin ON admin.group_id=g.id AND admin.user_id=i.issuer AND admin.role='ADMIN' AND admin.deleted_at IS NULL
 WHERE i.token_hash=$1 AND i.expires_at>clock_timestamp() AND i.used_at IS NULL AND i.revoked_at IS NULL
 AND g.join_policy='INVITE_ONLY' AND g.deleted_at IS NULL
 AND NOT EXISTS(SELECT 1 FROM group_memberships WHERE group_id=g.id AND user_id=$2 AND deleted_at IS NULL)
 FOR UPDATE OF i FOR SHARE OF g,admin`, hash[:], user).Scan(&group, &name)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrInviteUnavailable
	}
	if err != nil || !confirm {
		return name, err
	}
	tag, err := tx.Exec(ctx, `INSERT INTO group_join_requests(group_id,user_id,status) VALUES($1,$2,'PENDING')
 ON CONFLICT(group_id,user_id) DO UPDATE SET status='PENDING',requested_at=now(),reviewed_at=NULL,reviewed_by=NULL
 WHERE group_join_requests.status<>'PENDING'`, group, user)
	if err != nil {
		return "", err
	}
	if tag.RowsAffected() == 0 {
		return "", ErrInviteUnavailable
	}
	if _, err = tx.Exec(ctx, `UPDATE group_invites SET used_at=now() WHERE token_hash=$1`, hash[:]); err != nil {
		return "", err
	}
	if err = tx.Commit(ctx); err != nil {
		return "", err
	}
	r.notifyGroupAdminsOfJoinRequest(ctx, user, group)
	return name, nil
}
