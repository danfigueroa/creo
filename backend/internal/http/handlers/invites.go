package handlers

import (
	"encoding/json"
	"errors"
	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"net/http"
	"parish-viva/backend/internal/http/middleware"
	"parish-viva/backend/internal/http/shared"
	"parish-viva/backend/internal/repositories"
)

func (h *GroupHandler) Invites(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "private, no-store")
	if err := ensureAuthUser(h.service, r); err != nil {
		writeAuthSyncError(w, err)
		return
	}
	user := middleware.GetString(r.Context(), middleware.ContextKeyUserID)
	group := chi.URLParam(r, "id")
	revoke := chi.URLParam(r, "invite")
	var err error
	result := map[string]any{}
	if group == "" {
		var body struct {
			Token   string `json:"token"`
			Confirm bool   `json:"confirm"`
		}
		if json.NewDecoder(r.Body).Decode(&body) != nil {
			shared.WriteError(w, 400, "INVALID_BODY", "Invalid body", nil)
			return
		}
		result["name"], err = h.service.RedeemInvite(r.Context(), user, body.Token, body.Confirm)
	} else {
		if uuid.Validate(group) != nil || (revoke != "" && uuid.Validate(revoke) != nil) {
			shared.WriteError(w, 400, "INVALID_ID", "Invalid id", nil)
			return
		}
		result["items"], err = h.service.ManageInvites(r.Context(), user, group, r.Method == http.MethodPost, revoke)
	}
	switch {
	case errors.Is(err, repositories.ErrInviteUnavailable), errors.Is(err, repositories.ErrGroupAdminRequired):
		shared.WriteError(w, 404, "INVITE_UNAVAILABLE", "Invite unavailable", nil)
	case err != nil:
		shared.WriteError(w, 500, "INTERNAL_ERROR", "Unexpected error", nil)
	default:
		shared.WriteJSON(w, 200, result)
	}
}
