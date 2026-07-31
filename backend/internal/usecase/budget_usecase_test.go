package usecase_test

import (
	"errors"
	"testing"

	"expense-tracker/internal/domain"
	"expense-tracker/internal/usecase"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
)

type MockBudgetRepository struct {
	mock.Mock
}

func (m *MockBudgetRepository) Create(budget *domain.Budget) error {
	args := m.Called(budget)
	return args.Error(0)
}

func (m *MockBudgetRepository) GetByID(id, userID uint) (*domain.Budget, error) {
	args := m.Called(id, userID)
	if args.Get(0) != nil {
		return args.Get(0).(*domain.Budget), args.Error(1)
	}
	return nil, args.Error(1)
}

func (m *MockBudgetRepository) List(userID uint) ([]domain.Budget, error) {
	args := m.Called(userID)
	return args.Get(0).([]domain.Budget), args.Error(1)
}

func (m *MockBudgetRepository) Update(budget *domain.Budget) error {
	args := m.Called(budget)
	return args.Error(0)
}

func (m *MockBudgetRepository) Delete(id, userID uint) error {
	args := m.Called(id, userID)
	return args.Error(0)
}

func (m *MockBudgetRepository) GetSummaries(userID uint, month, year int) ([]domain.BudgetSummary, error) {
	args := m.Called(userID, month, year)
	return args.Get(0).([]domain.BudgetSummary), args.Error(1)
}

func TestBudgetUseCase_Create(t *testing.T) {
	mockRepo := new(MockBudgetRepository)
	uc := usecase.NewBudgetUseCase(mockRepo)

	req := &domain.CreateBudgetRequest{
		CategoryID:     1,
		Amount:         500,
		Month:          7,
		Year:           2024,
		AlertThreshold: 80,
	}

	mockRepo.On("Create", mock.AnythingOfType("*domain.Budget")).Return(nil)

	budget, err := uc.Create(1, req)

	assert.NoError(t, err)
	assert.NotNil(t, budget)
	assert.Equal(t, 500.0, budget.Amount)
	mockRepo.AssertExpectations(t)
}

func TestBudgetUseCase_GetSummaries(t *testing.T) {
	mockRepo := new(MockBudgetRepository)
	uc := usecase.NewBudgetUseCase(mockRepo)

	expected := []domain.BudgetSummary{
		{
			Budget:      domain.Budget{Amount: 500},
			SpentAmount: 250,
		},
	}

	mockRepo.On("GetSummaries", uint(1), 7, 2024).Return(expected, nil)

	summaries, err := uc.GetSummaries(1, 7, 2024)

	assert.NoError(t, err)
	assert.Len(t, summaries, 1)
	assert.Equal(t, 250.0, summaries[0].SpentAmount)
	mockRepo.AssertExpectations(t)
}
