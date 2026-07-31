package domain

import (
	"time"
)

type TransactionType string

const (
	Income  TransactionType = "income"
	Expense TransactionType = "expense"
)

type Transaction struct {
	ID          uint            `json:"id" gorm:"primaryKey"`
	UserID      uint            `json:"user_id" gorm:"index;not null"`
	Type        TransactionType `json:"type" gorm:"not null"`
	Amount      float64         `json:"amount" gorm:"not null"`
	CategoryID  uint            `json:"category_id" gorm:"not null"`
	Category    Category        `json:"category" gorm:"foreignKey:CategoryID"`
	Description string          `json:"description"`
	Date        time.Time       `json:"date" gorm:"not null;index"`
	CreatedAt   time.Time       `json:"created_at"`
	UpdatedAt   time.Time       `json:"updated_at"`
}

type CreateTransactionRequest struct {
	Type        TransactionType `json:"type" binding:"required,oneof=income expense"`
	Amount      float64         `json:"amount" binding:"required,gt=0"`
	CategoryID  uint            `json:"category_id" binding:"required"`
	Description string          `json:"description"`
	Date        string          `json:"date" binding:"required"`
}

type UpdateTransactionRequest struct {
	Type        TransactionType `json:"type" binding:"omitempty,oneof=income expense"`
	Amount      *float64        `json:"amount" binding:"omitempty,gt=0"`
	CategoryID  uint            `json:"category_id"`
	Description string          `json:"description"`
	Date        string          `json:"date"`
}

type TransactionFilter struct {
	UserID     uint
	CategoryID uint
	DateFrom   string
	DateTo    string
	Search    string
	SortBy    string // "amount", "date", "created_at"
	SortOrder string // "asc", "desc"
	Page      int
	Limit     int
}

type PaginatedResponse struct {
	Data       interface{} `json:"data"`
	Total      int64       `json:"total"`
	Page       int         `json:"page"`
	Limit      int         `json:"limit"`
	TotalPages int         `json:"total_pages"`
}

type TransactionRepository interface {
	Create(transaction *Transaction) error
	GetByID(id uint) (*Transaction, error)
	Update(transaction *Transaction) error
	Delete(id uint) error
	GetByUserID(filter TransactionFilter) ([]Transaction, int64, error)
}

type TransactionUseCase interface {
	Create(userID uint, req *CreateTransactionRequest) (*Transaction, error)
	GetByID(userID, id uint) (*Transaction, error)
	Update(userID, id uint, req *UpdateTransactionRequest) (*Transaction, error)
	Delete(userID, id uint) error
	List(filter TransactionFilter) (*PaginatedResponse, error)
}
