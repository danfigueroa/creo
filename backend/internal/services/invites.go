package services

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"parish-viva/backend/internal/repositories"
)

func (s *Service) ManageInvites(ctx context.Context, actor, group string, create bool, revoke string) ([]repositories.Invite, error) {
	token := ""
	if create {
		var b [32]byte
		if _, err := rand.Read(b[:]); err != nil {
			return nil, err
		}
		token = hex.EncodeToString(b[:])
	}
	return s.repo.ManageInvites(ctx, actor, group, token, revoke)
}
func (s *Service) RedeemInvite(ctx context.Context, user, token string, confirm bool) (string, error) {
	if len(token) != 64 {
		return "", repositories.ErrInviteUnavailable
	}
	return s.repo.RedeemInvite(ctx, user, token, confirm)
}
