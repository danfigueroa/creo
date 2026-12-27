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

func (h *ModerationHandler) Reports(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "private, no-store")
	if err := ensureAuthUser(h.service, r); err != nil {
		writeAuthSyncError(w, err)
		return
	}
	user := middleware.GetString(r.Context(), middleware.ContextKeyUserID)
	result := map[string]any{"ok": true}
	var err error
	if r.Method == http.MethodGet {
		result["items"], err = h.service.Reports(r.Context(), user)
	} else {
		var body struct{ Reason, UpdateID, Decision, Version string }
		id := chi.URLParam(r, "id")
		if json.NewDecoder(r.Body).Decode(&body) != nil || uuid.Validate(id) != nil || (body.UpdateID != "" && uuid.Validate(body.UpdateID) != nil) {
			shared.WriteError(w, 400, "INVALID_BODY", "Invalid payload", nil)
			return
		}
		if r.Method == http.MethodPatch {
			err = h.service.ResolveReport(r.Context(), user, id, body.Decision, body.Version)
		} else {
			err = h.service.ReportContent(r.Context(), user, id, body.UpdateID, body.Reason)
		}
	}
	if errors.Is(err, repositories.ErrReportUnavailable) {
		shared.WriteError(w, 409, "REPORT_UNAVAILABLE", "Report unavailable", nil)
		return
	}
	if err != nil {
		shared.WriteError(w, 500, "INTERNAL_ERROR", "Unexpected error", nil)
		return
	}
	shared.WriteJSON(w, 200, result)
}
