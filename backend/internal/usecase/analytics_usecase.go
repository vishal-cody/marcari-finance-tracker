package usecase

import "expense-tracker/internal/domain"

type analyticsUseCase struct {
	repo domain.AnalyticsRepository
}

// NewAnalyticsUseCase creates a new analytics use case.
func NewAnalyticsUseCase(repo domain.AnalyticsRepository) domain.AnalyticsUseCase {
	return &analyticsUseCase{repo: repo}
}

func (u *analyticsUseCase) GetSummary(userID uint) (*domain.AnalyticsSummary, error) {
	return u.repo.GetSummary(userID)
}

func (u *analyticsUseCase) GetMonthlyIncomeExpense(userID uint, year int) ([]domain.MonthlyIncomeExpense, error) {
	return u.repo.GetMonthlyIncomeExpense(userID, year)
}

func (u *analyticsUseCase) GetCategoryBreakdown(userID uint, month, year int) ([]domain.CategoryBreakdown, error) {
	return u.repo.GetCategoryBreakdown(userID, month, year)
}

func (u *analyticsUseCase) GetWeeklySpending(userID uint, weeks int) ([]domain.WeeklySpending, error) {
	return u.repo.GetWeeklySpending(userID, weeks)
}

func (u *analyticsUseCase) GetMonthlyTrend(userID uint, months int) ([]domain.MonthlyTrend, error) {
	return u.repo.GetMonthlyTrend(userID, months)
}
