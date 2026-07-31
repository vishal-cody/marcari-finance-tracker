package repository

import (
	"expense-tracker/internal/domain"
	"gorm.io/gorm"
)

type postgresCategoryRepository struct {
	db *gorm.DB
}

func NewCategoryRepository(db *gorm.DB) domain.CategoryRepository {
	return &postgresCategoryRepository{db: db}
}

func (r *postgresCategoryRepository) Create(category *domain.Category) error {
	return r.db.Create(category).Error
}

func (r *postgresCategoryRepository) GetByID(id uint) (*domain.Category, error) {
	var category domain.Category
	if err := r.db.First(&category, id).Error; err != nil {
		return nil, err
	}
	return &category, nil
}

func (r *postgresCategoryRepository) GetByUserID(userID uint) ([]domain.Category, error) {
	var categories []domain.Category
	if err := r.db.Where("user_id = ?", userID).Order("name asc").Find(&categories).Error; err != nil {
		return nil, err
	}
	return categories, nil
}

func (r *postgresCategoryRepository) Update(category *domain.Category) error {
	return r.db.Save(category).Error
}

func (r *postgresCategoryRepository) Delete(id uint) error {
	return r.db.Delete(&domain.Category{}, id).Error
}
