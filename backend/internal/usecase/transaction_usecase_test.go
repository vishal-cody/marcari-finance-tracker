package usecase_test

import (
	"errors"
	"testing"
	"time"

	"expense-tracker/internal/domain"
	"expense-tracker/internal/usecase"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
)

// MockTransactionRepository is a mock implementation of domain.TransactionRepository
type MockTransactionRepository struct {
	mock.Mock
}

func (m *MockTransactionRepository) Create(tx *domain.Transaction) error {
	args := m.Called(tx)
	return args.Error(0)
}

func (m *MockTransactionRepository) GetByID(id uint, userID uint) (*domain.Transaction, error) {
	args := m.Called(id, userID)
	if args.Get(0) != nil {
		return args.Get(0).(*domain.Transaction), args.Error(1)
	}
	return nil, args.Error(1)
}

func (m *MockTransactionRepository) List(userID uint, page, limit int, sort, category string) ([]domain.Transaction, int64, error) {
	args := m.Called(userID, page, limit, sort, category)
	return args.Get(0).([]domain.Transaction), args.Get(1).(int64), args.Error(2)
}

func (m *MockTransactionRepository) Update(tx *domain.Transaction) error {
	args := m.Called(tx)
	return args.Error(0)
}

func (m *MockTransactionRepository) Delete(id uint, userID uint) error {
	args := m.Called(id, userID)
	return args.Error(0)
}

func TestTransactionUseCase_Create(t *testing.T) {
	mockRepo := new(MockTransactionRepository)
	uc := usecase.NewTransactionUseCase(mockRepo)

	req := &domain.CreateTransactionRequest{
		Amount: 100,
		Type:   "expense",
		Date:   time.Now().Format(time.RFC3339),
		Notes:  "Test",
	}

	mockRepo.On("Create", mock.AnythingOfType("*domain.Transaction")).Return(nil)

	tx, err := uc.Create(1, req)

	assert.NoError(t, err)
	assert.NotNil(t, tx)
	assert.Equal(t, 100.0, tx.Amount)
	assert.Equal(t, "expense", tx.Type)
	mockRepo.AssertExpectations(t)
}

func TestTransactionUseCase_GetByID_NotFound(t *testing.T) {
	mockRepo := new(MockTransactionRepository)
	uc := usecase.NewTransactionUseCase(mockRepo)

	mockRepo.On("GetByID", uint(1), uint(1)).Return(nil, errors.New("not found"))

	tx, err := uc.GetByID(1, 1)

	assert.Error(t, err)
	assert.Nil(t, tx)
	mockRepo.AssertExpectations(t)
}
