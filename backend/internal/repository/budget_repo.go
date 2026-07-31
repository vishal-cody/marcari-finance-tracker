package repository

import (
	"expense-tracker/internal/domain"
	"gorm.io/gorm"
)

type postgresBudgetRepository struct {
	db *gorm.DB
}

func NewBudgetRepository(db *gorm.DB) domain.BudgetRepository {
	return &postgresBudgetRepository{db: db}
}

func (r *postgresBudgetRepository) Create(budget *domain.Budget) error {
	return r.db.Create(budget).Error
}

func (r *postgresBudgetRepository) GetByID(id uint) (*domain.Budget, error) {
	var budget domain.Budget
	if err := r.db.Preload("Category").First(&budget, id).Error; err != nil {
		return nil, err
	}
	return &budget, nil
}

func (r *postgresBudgetRepository) Update(budget *domain.Budget) error {
	return r.db.Save(budget).Error
}

func (r *postgresBudgetRepository) Delete(id uint) error {
	return r.db.Delete(&domain.Budget{}, id).Error
}

func (r *postgresBudgetRepository) GetByUserID(userID uint, month, year int) ([]domain.Budget, error) {
	var budgets []domain.Budget
	if err := r.db.Preload("Category").Where("user_id = ? AND month = ? AND year = ?", userID, month, year).Find(&budgets).Error; err != nil {
		return nil, err
	}
	return budgets, nil
}

func (r *postgresBudgetRepository) GetBudgetSummaries(userID uint, month, year int) ([]domain.BudgetSummary, error) {
	var budgets []domain.Budget
	if err := r.db.Preload("Category").Where("user_id = ? AND month = ? AND year = ?", userID, month, year).Find(&budgets).Error; err != nil {
		return nil, err
	}

	var summaries []domain.BudgetSummary
	for _, b := range budgets {
		var spent float64
		// Calculate spent amount by summing transactions for this category in this month
		// We use Postgres extract for month and year, but it's simpler to do a date range
		// Or we can just use raw query.
		r.db.Model(&domain.Transaction{}).
			Where("user_id = ? AND category_id = ? AND EXTRACT(MONTH FROM date) = ? AND EXTRACT(YEAR FROM date) = ? AND type = 'expense'", userID, b.CategoryID, month, year).
			Select("COALESCE(SUM(amount), 0)").
			Scan(&spent)

		summaries = append(summaries, domain.BudgetSummary{
			Budget:          b,
			SpentAmount:     spent,
			RemainingAmount: b.Amount - spent,
		})
	}
	return summaries, nil
}
