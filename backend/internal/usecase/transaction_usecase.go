package usecase

import (
	"errors"
	"math"
	"time"

	"expense-tracker/internal/domain"
)

type transactionUseCase struct {
	repo domain.TransactionRepository
}

func NewTransactionUseCase(repo domain.TransactionRepository) domain.TransactionUseCase {
	return &transactionUseCase{repo: repo}
}

func (u *transactionUseCase) Create(userID uint, req *domain.CreateTransactionRequest) (*domain.Transaction, error) {
	date, err := time.Parse("2006-01-02", req.Date)
	if err != nil {
		return nil, errors.New("invalid date format, use YYYY-MM-DD")
	}

	transaction := &domain.Transaction{
		UserID:      userID,
		Type:        req.Type,
		Amount:      req.Amount,
		CategoryID:  req.CategoryID,
		Description: req.Description,
		Date:        date,
	}

	if err := u.repo.Create(transaction); err != nil {
		return nil, err
	}

	return u.GetByID(userID, transaction.ID)
}

func (u *transactionUseCase) GetByID(userID, id uint) (*domain.Transaction, error) {
	tx, err := u.repo.GetByID(id)
	if err != nil {
		return nil, errors.New("transaction not found")
	}

	if tx.UserID != userID {
		return nil, errors.New("unauthorized")
	}

	return tx, nil
}

func (u *transactionUseCase) Update(userID, id uint, req *domain.UpdateTransactionRequest) (*domain.Transaction, error) {
	tx, err := u.repo.GetByID(id)
	if err != nil {
		return nil, errors.New("transaction not found")
	}

	if tx.UserID != userID {
		return nil, errors.New("unauthorized")
	}

	if req.Type != "" {
		tx.Type = req.Type
	}
	if req.Amount != nil {
		tx.Amount = *req.Amount
	}
	if req.CategoryID != 0 {
		tx.CategoryID = req.CategoryID
	}
	if req.Description != "" {
		tx.Description = req.Description
	}
	if req.Date != "" {
		date, err := time.Parse("2006-01-02", req.Date)
		if err != nil {
			return nil, errors.New("invalid date format, use YYYY-MM-DD")
		}
		tx.Date = date
	}

	if err := u.repo.Update(tx); err != nil {
		return nil, err
	}

	return u.GetByID(userID, tx.ID)
}

func (u *transactionUseCase) Delete(userID, id uint) error {
	tx, err := u.repo.GetByID(id)
	if err != nil {
		return errors.New("transaction not found")
	}

	if tx.UserID != userID {
		return errors.New("unauthorized")
	}

	return u.repo.Delete(id)
}

func (u *transactionUseCase) List(filter domain.TransactionFilter) (*domain.PaginatedResponse, error) {
	if filter.Page < 1 {
		filter.Page = 1
	}
	if filter.Limit < 1 {
		filter.Limit = 10
	}

	transactions, total, err := u.repo.GetByUserID(filter)
	if err != nil {
		return nil, err
	}

	totalPages := int(math.Ceil(float64(total) / float64(filter.Limit)))

	return &domain.PaginatedResponse{
		Data:       transactions,
		Total:      total,
		Page:       filter.Page,
		Limit:      filter.Limit,
		TotalPages: totalPages,
	}, nil
}
