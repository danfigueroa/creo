package http

import (
	"net/http"

	"parish-viva/backend/internal/auth"
	"parish-viva/backend/internal/config"
	"parish-viva/backend/internal/http/apidocs"
	"parish-viva/backend/internal/http/handlers"
	"parish-viva/backend/internal/http/middleware"
	"parish-viva/backend/internal/services"

	"github.com/go-chi/chi/v5"
	chimiddleware "github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/httprate"
	"go.uber.org/zap"
)

func NewRouter(cfg config.Config, logger *zap.Logger, service *services.Service) http.Handler {
	r := chi.NewRouter()
	validator := auth.NewValidator(cfg.JWTIssuer, cfg.JWKSURL, cfg.JWKSCacheTTL)

	healthHandler := handlers.NewHealthHandler()
	profileHandler := handlers.NewProfileHandler(service)
	prayerHandler := handlers.NewPrayerHandler(service, cfg.PrayedWindowHours)
	moderationHandler := handlers.NewModerationHandler(service)
	groupHandler := handlers.NewGroupHandler(service)
	friendHandler := handlers.NewFriendHandler(service)
	blockHandler := handlers.NewBlockHandler(service)
	notificationHandler := handlers.NewNotificationHandler(service)
	announcementHandler := handlers.NewAnnouncementHandler(service)
	verseHandler := handlers.NewVerseHandler(service, cfg.PrayedWindowHours)
	accountHandler := handlers.NewAccountHandler(service)

	r.Use(chimiddleware.Recoverer)
	// Atrás do proxy da Vercel, RemoteAddr é o IP do proxy; RealIP resolve
	// X-Forwarded-For/X-Real-IP para o rate-limit por IP funcionar de verdade.
	r.Use(chimiddleware.RealIP)
	r.Use(middleware.RequestID)
	r.Use(middleware.SecurityHeaders)
	r.Use(middleware.Logging(logger))
	r.Use(middleware.CORS(cfg.CORSAllowedOrigins))
	r.Use(httprate.LimitByIP(cfg.RateLimitRequests, cfg.RateLimitWindow))

	r.Get("/health", healthHandler.GetHealth)
	r.Get("/docs", apidocs.UI)
	r.Get("/docs/", apidocs.UI)
	r.Get("/docs/openapi.yaml", apidocs.Spec)

	r.Route("/api/v1", func(api chi.Router) {
		api.Use(middleware.BodyLimit)
		api.With(middleware.OptionalAuth(validator)).Get("/feed", prayerHandler.ListPublic)
		api.With(middleware.OptionalAuth(validator)).Get("/feed/public", prayerHandler.ListPublic)
		api.Get("/username-availability", profileHandler.UsernameAvailability)
		api.With(middleware.OptionalAuth(validator), middleware.UUIDParams).Get("/verses/shares/{id}", verseHandler.GetShare)

		api.Group(func(protected chi.Router) {
			protected.Use(middleware.RequireAuth(validator))
			protected.Use(middleware.UUIDParams)
			protected.Use(middleware.WriteRateLimit(cfg.WriteRateLimitRequests, cfg.RateLimitWindow))
			protected.Get("/profile", profileHandler.GetProfile)
			protected.Get("/profile/stats", profileHandler.GetProfileStats)
			protected.Get("/me/requests", profileHandler.ListOwnRequests)
			protected.Get("/me/prayers", profileHandler.ListMyPrayers)
			protected.Get("/me/export", accountHandler.Export)
			protected.Delete("/me", accountHandler.Delete)
			protected.Patch("/profile", profileHandler.UpdateProfile)
			protected.Patch("/profile/tradition", profileHandler.UpdateTradition)
			protected.Patch("/profile/language", profileHandler.UpdateLanguage)
			protected.Get("/users/{username}", profileHandler.GetPublicProfile)
			protected.Get("/feed/home", prayerHandler.ListHome)
			protected.Get("/feed/groups", prayerHandler.ListGroupsFeed)
			protected.Get("/feed/friends", prayerHandler.ListFriendsFeed)
			protected.Get("/groups", groupHandler.ListMine)
			protected.Get("/groups/search", groupHandler.Search)
			protected.Post("/groups", groupHandler.Create)
			protected.Get("/groups/{id}", groupHandler.GetDetails)
			protected.Patch("/groups/{id}", groupHandler.Update)
			protected.Get("/groups/{id}/feed", groupHandler.ListGroupFeed)
			protected.Get("/groups/{id}/members", groupHandler.ListMembers)
			protected.Patch("/groups/{id}/members/{userId}", groupHandler.ChangeMemberRole)
			protected.Delete("/groups/{id}/members/{userId}", groupHandler.RemoveMember)
			protected.Post("/groups/{id}/leave", groupHandler.Leave)
			protected.Get("/groups/{id}/invites", groupHandler.Invites)
			protected.Post("/groups/{id}/invites", groupHandler.Invites)
			protected.Delete("/groups/{id}/invites/{invite}", groupHandler.Invites)
			protected.Post("/invites/redeem", groupHandler.Invites)
			protected.Post("/groups/{id}/join-requests", groupHandler.RequestJoin)
			protected.Get("/groups/{id}/join-requests", groupHandler.ListJoinRequests)
			protected.Post("/groups/{id}/join-requests/{requestId}/approve", groupHandler.ApproveJoinRequest)
			protected.Post("/groups/{id}/join-requests/{requestId}/reject", groupHandler.RejectJoinRequest)
			protected.Post("/groups/{id}/announcements", announcementHandler.Create)
			protected.Get("/groups/{id}/announcements", announcementHandler.ListByGroup)
			protected.Patch("/groups/{id}/announcements/{aid}", announcementHandler.Update)
			protected.Delete("/groups/{id}/announcements/{aid}", announcementHandler.Delete)
			protected.Get("/friends", friendHandler.ListFriends)
			protected.Get("/friends/requests", friendHandler.ListPendingRequests)
			protected.Post("/friends/requests", friendHandler.SendRequest)
			protected.Post("/friends/requests/{requestId}/accept", friendHandler.AcceptRequest)
			protected.Post("/friends/requests/{requestId}/reject", friendHandler.RejectRequest)
			protected.Delete("/friends/requests/{requestId}", friendHandler.CancelRequest)
			protected.Delete("/friends/{userId}", friendHandler.RemoveFriend)
			protected.Get("/users/search", friendHandler.SearchUsers)
			protected.Get("/users/suggested", friendHandler.SuggestFriends)
			protected.Get("/blocks", blockHandler.List)
			protected.Post("/blocks", blockHandler.Block)
			protected.Delete("/blocks/{userId}", blockHandler.Unblock)

			protected.Post("/requests", prayerHandler.Create)
			protected.Get("/requests/{id}", prayerHandler.GetByID)
			protected.Patch("/requests/{id}", prayerHandler.Update)
			protected.Delete("/requests/{id}", prayerHandler.Delete)
			protected.Post("/requests/{id}/answer", prayerHandler.Answer)
			protected.Delete("/requests/{id}/answer", prayerHandler.Unanswer)
			protected.Post("/requests/{id}/pray", prayerHandler.Pray)
			protected.Get("/requests/{id}/actions", prayerHandler.ListActions)
			protected.Get("/requests/{id}/updates", prayerHandler.ListUpdates)
			protected.Post("/requests/{id}/updates", prayerHandler.CreateUpdate)
			protected.Get("/verses/today", verseHandler.Today)
			protected.Post("/verses/shares", verseHandler.CreateShare)
			protected.Delete("/verses/shares/{id}", verseHandler.DeleteShare)
			protected.Post("/verses/shares/{id}/pray", verseHandler.PrayShare)
			protected.Get("/verses/shares/{id}/actions", verseHandler.ListShareActions)
			protected.Post("/requests/{id}/reports", moderationHandler.Reports)
			protected.Get("/moderation/reports", moderationHandler.Reports)
			protected.Patch("/moderation/reports/{id}", moderationHandler.Reports)
			protected.Get("/moderation/queue", moderationHandler.Queue)
			protected.Post("/moderation/{requestId}/approve", moderationHandler.Approve)
			protected.Post("/moderation/{requestId}/reject", moderationHandler.Reject)
			protected.Post("/moderation/{requestId}/request-changes", moderationHandler.RequestChanges)
			protected.Get("/moderation/{requestId}/history", moderationHandler.History)

			protected.Get("/notifications", notificationHandler.List)
			protected.Get("/notifications/unread-count", notificationHandler.UnreadCount)
			protected.Post("/notifications/{id}/read", notificationHandler.MarkRead)
			protected.Post("/notifications/read-all", notificationHandler.MarkAllRead)
		})
	})

	return r
}
