package domain

import "time"

type Budget struct {
	ID             uint      `json:"id" gorm:"primaryKey"`
	UserID         uint      `json:"user_id" gorm:"index;not null"`
	CategoryID     uint      `json:"category_id" gorm:"not null"`
	Category       Category  `json:"category" gorm:"foreignKey:CategoryID"`
	Amount         float64   `json:"amount" gorm:"not null"`
	Month          int       `json:"month" gorm:"not null"` // 1-12
	Year           int       `json:"year" gorm:"not null"`
	AlertThreshold float64   `json:"alert_threshold" gorm:"default:80.0"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

type BudgetSummary struct {
	Budget
	SpentAmount     float64 `json:"spent_amount"`
	RemainingAmount float64 `json:"remaining_amount"`
}

type CreateBudgetRequest struct {
	CategoryID     uint    `json:"category_id" binding:"required"`
	Amount         float64 `json:"amount" binding:"required,gt=0"`
	Month          int     `json:"month" binding:"required,min=1,max=12"`
	Year           int     `json:"year" binding:"required"`
	AlertThreshold float64 `json:"alert_threshold" binding:"omitempty,min=0,max=100"`
}

type UpdateBudgetRequest struct {
	Amount         *float64 `json:"amount" binding:"omitempty,gt=0"`
	AlertThreshold *float64 `json:"alert_threshold" binding:"omitempty,min=0,max=100"`
}

type BudgetRepository interface {
	Create(budget *Budget) error
	GetByID(id uint) (*Budget, error)
	Update(budget *Budget) error
	Delete(id uint) error
	GetByUserID(userID uint, month, year int) ([]Budget, error)
	GetBudgetSummaries(userID uint, month, year int) ([]BudgetSummary, error)
}

type BudgetUseCase interface {
	Create(userID uint, req *CreateBudgetRequest) (*Budget, error)
	GetByID(userID, id uint) (*Budget, error)
	Update(userID, id uint, req *UpdateBudgetRequest) (*Budget, error)
	Delete(userID, id uint) error
	GetByUserID(userID uint, month, year int) ([]Budget, error)
	GetBudgetSummaries(userID uint, month, year int) ([]BudgetSummary, error)
}
