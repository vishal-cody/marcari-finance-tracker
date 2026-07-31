package usecase

import (
	"errors"
	"expense-tracker/internal/domain"
)

type categoryUseCase struct {
	repo domain.CategoryRepository
}

func NewCategoryUseCase(repo domain.CategoryRepository) domain.CategoryUseCase {
	return &categoryUseCase{repo: repo}
}

func (u *categoryUseCase) Create(userID uint, req *domain.CreateCategoryRequest) (*domain.Category, error) {
	category := &domain.Category{
		UserID: userID,
		Name:   req.Name,
		Color:  req.Color,
	}

	if err := u.repo.Create(category); err != nil {
		return nil, err
	}
	return category, nil
}

func (u *categoryUseCase) GetByID(userID, id uint) (*domain.Category, error) {
	category, err := u.repo.GetByID(id)
	if err != nil {
		return nil, errors.New("category not found")
	}
	if category.UserID != userID {
		return nil, errors.New("unauthorized")
	}
	return category, nil
}

func (u *categoryUseCase) GetByUserID(userID uint) ([]domain.Category, error) {
	return u.repo.GetByUserID(userID)
}

func (u *categoryUseCase) Update(userID, id uint, req *domain.UpdateCategoryRequest) (*domain.Category, error) {
	category, err := u.repo.GetByID(id)
	if err != nil {
		return nil, errors.New("category not found")
	}
	if category.UserID != userID {
		return nil, errors.New("unauthorized")
	}

	if req.Name != "" {
		category.Name = req.Name
	}
	if req.Color != "" {
		category.Color = req.Color
	}

	if err := u.repo.Update(category); err != nil {
		return nil, err
	}
	return category, nil
}

func (u *categoryUseCase) Delete(userID, id uint) error {
	category, err := u.repo.GetByID(id)
	if err != nil {
		return errors.New("category not found")
	}
	if category.UserID != userID {
		return errors.New("unauthorized")
	}
	return u.repo.Delete(id)
}
