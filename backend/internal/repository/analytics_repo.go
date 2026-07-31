package repository

import (
	"fmt"
	"time"

	"expense-tracker/internal/domain"

	"gorm.io/gorm"
)

type postgresAnalyticsRepository struct {
	db *gorm.DB
}

// NewAnalyticsRepository creates a new analytics repository backed by PostgreSQL.
func NewAnalyticsRepository(db *gorm.DB) domain.AnalyticsRepository {
	return &postgresAnalyticsRepository{db: db}
}

// GetSummary returns aggregate income, expense, balance, and savings rate for a user.
func (r *postgresAnalyticsRepository) GetSummary(userID uint) (*domain.AnalyticsSummary, error) {
	type result struct {
		Type  string  `gorm:"column:type"`
		Total float64 `gorm:"column:total"`
	}
	var results []result
	err := r.db.Model(&domain.Transaction{}).
		Select("type, COALESCE(SUM(amount), 0) as total").
		Where("user_id = ?", userID).
		Group("type").
		Scan(&results).Error
	if err != nil {
		return nil, err
	}

	summary := &domain.AnalyticsSummary{}
	for _, row := range results {
		switch row.Type {
		case "income":
			summary.TotalIncome = row.Total
		case "expense":
			summary.TotalExpense = row.Total
		}
	}
	summary.Balance = summary.TotalIncome - summary.TotalExpense
	if summary.TotalIncome > 0 {
		summary.SavingsRate = ((summary.TotalIncome - summary.TotalExpense) / summary.TotalIncome) * 100
	}
	return summary, nil
}

// GetMonthlyIncomeExpense returns income vs expense grouped by month for a given year.
func (r *postgresAnalyticsRepository) GetMonthlyIncomeExpense(userID uint, year int) ([]domain.MonthlyIncomeExpense, error) {
	type row struct {
		Month   int     `gorm:"column:month"`
		Income  float64 `gorm:"column:income"`
		Expense float64 `gorm:"column:expense"`
	}
	var rows []row

	query := `
		SELECT
			EXTRACT(MONTH FROM date)::int AS month,
			COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income,
			COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expense
		FROM transactions
		WHERE user_id = ? AND EXTRACT(YEAR FROM date) = ?
		GROUP BY EXTRACT(MONTH FROM date)
		ORDER BY month
	`
	if err := r.db.Raw(query, userID, year).Scan(&rows).Error; err != nil {
		return nil, err
	}

	// Fill all 12 months (0 for missing)
	monthMap := make(map[int]row)
	for _, r := range rows {
		monthMap[r.Month] = r
	}

	result := make([]domain.MonthlyIncomeExpense, 12)
	for i := 1; i <= 12; i++ {
		r, ok := monthMap[i]
		if ok {
			result[i-1] = domain.MonthlyIncomeExpense{Month: i, Year: year, Income: r.Income, Expense: r.Expense}
		} else {
			result[i-1] = domain.MonthlyIncomeExpense{Month: i, Year: year, Income: 0, Expense: 0}
		}
	}
	return result, nil
}

// GetCategoryBreakdown returns expense totals grouped by category for a given month/year.
func (r *postgresAnalyticsRepository) GetCategoryBreakdown(userID uint, month, year int) ([]domain.CategoryBreakdown, error) {
	type row struct {
		CategoryID    uint    `gorm:"column:category_id"`
		CategoryName  string  `gorm:"column:category_name"`
		CategoryColor string  `gorm:"column:category_color"`
		Total         float64 `gorm:"column:total"`
	}
	var rows []row

	query := `
		SELECT
			t.category_id,
			c.name AS category_name,
			c.color AS category_color,
			COALESCE(SUM(t.amount), 0) AS total
		FROM transactions t
		JOIN categories c ON c.id = t.category_id
		WHERE t.user_id = ? AND t.type = 'expense'
			AND EXTRACT(MONTH FROM t.date) = ?
			AND EXTRACT(YEAR FROM t.date) = ?
		GROUP BY t.category_id, c.name, c.color
		ORDER BY total DESC
	`
	if err := r.db.Raw(query, userID, month, year).Scan(&rows).Error; err != nil {
		return nil, err
	}

	result := make([]domain.CategoryBreakdown, len(rows))
	for i, row := range rows {
		result[i] = domain.CategoryBreakdown{
			CategoryID:    row.CategoryID,
			CategoryName:  row.CategoryName,
			CategoryColor: row.CategoryColor,
			Total:         row.Total,
		}
	}
	return result, nil
}

// GetWeeklySpending returns expense totals grouped by week for the last N weeks.
func (r *postgresAnalyticsRepository) GetWeeklySpending(userID uint, weeks int) ([]domain.WeeklySpending, error) {
	type row struct {
		WeekStart time.Time `gorm:"column:week_start"`
		Total     float64   `gorm:"column:total"`
	}
	var rows []row

	query := `
		SELECT
			DATE_TRUNC('week', date)::date AS week_start,
			COALESCE(SUM(amount), 0) AS total
		FROM transactions
		WHERE user_id = ? AND type = 'expense'
			AND date >= NOW() - INTERVAL '1 week' * ?
		GROUP BY DATE_TRUNC('week', date)
		ORDER BY week_start
	`
	if err := r.db.Raw(query, userID, weeks).Scan(&rows).Error; err != nil {
		return nil, err
	}

	result := make([]domain.WeeklySpending, len(rows))
	for i, row := range rows {
		result[i] = domain.WeeklySpending{
			WeekStart: row.WeekStart.Format("2006-01-02"),
			Total:     row.Total,
		}
	}
	return result, nil
}

// GetMonthlyTrend returns income/expense totals for the last N months.
func (r *postgresAnalyticsRepository) GetMonthlyTrend(userID uint, months int) ([]domain.MonthlyTrend, error) {
	type row struct {
		Month   int     `gorm:"column:month"`
		Year    int     `gorm:"column:year"`
		Income  float64 `gorm:"column:income"`
		Expense float64 `gorm:"column:expense"`
	}
	var rows []row

	query := `
		SELECT
			EXTRACT(MONTH FROM date)::int AS month,
			EXTRACT(YEAR FROM date)::int AS year,
			COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income,
			COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expense
		FROM transactions
		WHERE user_id = ?
			AND date >= (DATE_TRUNC('month', NOW()) - INTERVAL '1 month' * ?)
		GROUP BY EXTRACT(YEAR FROM date), EXTRACT(MONTH FROM date)
		ORDER BY year, month
	`
	if err := r.db.Raw(query, userID, months-1).Scan(&rows).Error; err != nil {
		return nil, err
	}

	// Build a full list of the last N months (filling gaps with 0)
	now := time.Now()
	result := make([]domain.MonthlyTrend, 0, months)
	dataMap := make(map[string]row)
	for _, r := range rows {
		key := fmt.Sprintf("%d-%d", r.Year, r.Month)
		dataMap[key] = r
	}

	for i := months - 1; i >= 0; i-- {
		t := now.AddDate(0, -i, 0)
		m := int(t.Month())
		y := t.Year()
		key := fmt.Sprintf("%d-%d", y, m)
		if r, ok := dataMap[key]; ok {
			result = append(result, domain.MonthlyTrend{Month: m, Year: y, Income: r.Income, Expense: r.Expense})
		} else {
			result = append(result, domain.MonthlyTrend{Month: m, Year: y, Income: 0, Expense: 0})
		}
	}

	return result, nil
}
