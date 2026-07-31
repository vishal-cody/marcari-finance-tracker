package domain

// AnalyticsSummary holds the overall financial summary for a user.
type AnalyticsSummary struct {
	TotalIncome  float64 `json:"total_income"`
	TotalExpense float64 `json:"total_expense"`
	Balance      float64 `json:"balance"`
	SavingsRate  float64 `json:"savings_rate"` // percentage
}

// MonthlyIncomeExpense represents income vs expense for a single month.
type MonthlyIncomeExpense struct {
	Month   int     `json:"month"`
	Year    int     `json:"year"`
	Income  float64 `json:"income"`
	Expense float64 `json:"expense"`
}

// CategoryBreakdown represents total spending for a single category.
type CategoryBreakdown struct {
	CategoryID    uint    `json:"category_id"`
	CategoryName  string  `json:"category_name"`
	CategoryColor string  `json:"category_color"`
	Total         float64 `json:"total"`
}

// WeeklySpending represents total spending for a single week.
type WeeklySpending struct {
	WeekStart string  `json:"week_start"` // YYYY-MM-DD
	Total     float64 `json:"total"`
}

// MonthlyTrend represents income/expense trend for a single month (last 12 months).
type MonthlyTrend struct {
	Month   int     `json:"month"`
	Year    int     `json:"year"`
	Income  float64 `json:"income"`
	Expense float64 `json:"expense"`
}

// AnalyticsRepository defines the data access methods for analytics aggregation.
type AnalyticsRepository interface {
	GetSummary(userID uint) (*AnalyticsSummary, error)
	GetMonthlyIncomeExpense(userID uint, year int) ([]MonthlyIncomeExpense, error)
	GetCategoryBreakdown(userID uint, month, year int) ([]CategoryBreakdown, error)
	GetWeeklySpending(userID uint, weeks int) ([]WeeklySpending, error)
	GetMonthlyTrend(userID uint, months int) ([]MonthlyTrend, error)
}

// AnalyticsUseCase defines the business logic methods for analytics.
type AnalyticsUseCase interface {
	GetSummary(userID uint) (*AnalyticsSummary, error)
	GetMonthlyIncomeExpense(userID uint, year int) ([]MonthlyIncomeExpense, error)
	GetCategoryBreakdown(userID uint, month, year int) ([]CategoryBreakdown, error)
	GetWeeklySpending(userID uint, weeks int) ([]WeeklySpending, error)
	GetMonthlyTrend(userID uint, months int) ([]MonthlyTrend, error)
}
