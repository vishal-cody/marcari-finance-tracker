package usecase

import (
	"errors"
	"expense-tracker/internal/domain"
)

type budgetUseCase struct {
	repo domain.BudgetRepository
}

func NewBudgetUseCase(repo domain.BudgetRepository) domain.BudgetUseCase {
	return &budgetUseCase{repo: repo}
}

func (u *budgetUseCase) Create(userID uint, req *domain.CreateBudgetRequest) (*domain.Budget, error) {
	budget := &domain.Budget{
		UserID:         userID,
		CategoryID:     req.CategoryID,
		Amount:         req.Amount,
		Month:          req.Month,
		Year:           req.Year,
		AlertThreshold: req.AlertThreshold,
	}

	if budget.AlertThreshold == 0 {
		budget.AlertThreshold = 80.0
	}

	if err := u.repo.Create(budget); err != nil {
		return nil, err
	}
	
	return u.repo.GetByID(budget.ID) // To preload category
}

func (u *budgetUseCase) GetByID(userID, id uint) (*domain.Budget, error) {
	budget, err := u.repo.GetByID(id)
	if err != nil {
		return nil, errors.New("budget not found")
	}
	if budget.UserID != userID {
		return nil, errors.New("unauthorized")
	}
	return budget, nil
}

func (u *budgetUseCase) Update(userID, id uint, req *domain.UpdateBudgetRequest) (*domain.Budget, error) {
	budget, err := u.repo.GetByID(id)
	if err != nil {
		return nil, errors.New("budget not found")
	}
	if budget.UserID != userID {
		return nil, errors.New("unauthorized")
	}

	if req.Amount != nil {
		budget.Amount = *req.Amount
	}
	if req.AlertThreshold != nil {
		budget.AlertThreshold = *req.AlertThreshold
	}

	if err := u.repo.Update(budget); err != nil {
		return nil, err
	}
	return budget, nil
}

func (u *budgetUseCase) Delete(userID, id uint) error {
	budget, err := u.repo.GetByID(id)
	if err != nil {
		return errors.New("budget not found")
	}
	if budget.UserID != userID {
		return errors.New("unauthorized")
	}
	return u.repo.Delete(id)
}

func (u *budgetUseCase) GetByUserID(userID uint, month, year int) ([]domain.Budget, error) {
	return u.repo.GetByUserID(userID, month, year)
}

func (u *budgetUseCase) GetBudgetSummaries(userID uint, month, year int) ([]domain.BudgetSummary, error) {
	return u.repo.GetBudgetSummaries(userID, month, year)
}
