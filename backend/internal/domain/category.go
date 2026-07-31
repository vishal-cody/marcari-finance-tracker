package domain

import "time"

type Category struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	UserID    uint      `json:"user_id" gorm:"index;not null"`
	Name      string    `json:"name" gorm:"not null"`
	Color     string    `json:"color"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type CreateCategoryRequest struct {
	Name  string `json:"name" binding:"required"`
	Color string `json:"color"`
}

type UpdateCategoryRequest struct {
	Name  string `json:"name" binding:"omitempty"`
	Color string `json:"color" binding:"omitempty"`
}

type CategoryRepository interface {
	Create(category *Category) error
	GetByID(id uint) (*Category, error)
	GetByUserID(userID uint) ([]Category, error)
	Update(category *Category) error
	Delete(id uint) error
}

type CategoryUseCase interface {
	Create(userID uint, req *CreateCategoryRequest) (*Category, error)
	GetByID(userID, id uint) (*Category, error)
	GetByUserID(userID uint) ([]Category, error)
	Update(userID, id uint, req *UpdateCategoryRequest) (*Category, error)
	Delete(userID, id uint) error
}
