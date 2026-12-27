package services

import (
	"context"
	"parish-viva/backend/internal/repositories"
)

func (s *Service) ReportContent(ctx context.Context, user, request, update, reason string) error {
	switch reason {
	case "abuse", "privacy", "fraud", "other":
		return s.repo.ReportContent(ctx, user, request, update, reason)
	}
	return repositories.ErrReportUnavailable
}
func (s *Service) Reports(ctx context.Context, user string) ([]repositories.Report, error) {
	return s.repo.Reports(ctx, user)
}
func (s *Service) ResolveReport(ctx context.Context, user, id, decision, version string) error {
	if decision != "keep" && decision != "hide" {
		return repositories.ErrReportUnavailable
	}
	return s.repo.ResolveReport(ctx, user, id, decision, version)
}
