package usecase

import (
	"errors"
	"expense-tracker/internal/domain"
	"expense-tracker/pkg/utils"
)

type userUseCase struct {
	repo    domain.UserRepository
	catRepo domain.CategoryRepository
}

func NewUserUseCase(repo domain.UserRepository, catRepo domain.CategoryRepository) domain.UserUseCase {
	return &userUseCase{
		repo:    repo,
		catRepo: catRepo,
	}
}

func (u *userUseCase) Register(req *domain.RegisterRequest) (*domain.AuthResponse, error) {
	// Check if user exists
	existing, _ := u.repo.GetByEmail(req.Email)
	if existing != nil {
		return nil, errors.New("email already in use")
	}

	// Hash password
	hashedPassword, err := utils.HashPassword(req.Password)
	if err != nil {
		return nil, err
	}

	user := &domain.User{
		Email:    req.Email,
		Password: hashedPassword,
	}

	// Save user
	if err := u.repo.Create(user); err != nil {
		return nil, err
	}

	// Seed default categories
	defaultCats := []domain.Category{
		{UserID: user.ID, Name: "Food & Dining", Color: "#EF4444"},
		{UserID: user.ID, Name: "Transportation", Color: "#3B82F6"},
		{UserID: user.ID, Name: "Housing", Color: "#10B981"},
		{UserID: user.ID, Name: "Utilities", Color: "#F59E0B"},
		{UserID: user.ID, Name: "Entertainment", Color: "#8B5CF6"},
		{UserID: user.ID, Name: "Shopping", Color: "#EC4899"},
		{UserID: user.ID, Name: "Salary", Color: "#22C55E"},
		{UserID: user.ID, Name: "Others", Color: "#6B7280"},
	}
	for _, c := range defaultCats {
		_ = u.catRepo.Create(&c)
	}

	// Generate tokens
	access, refresh, err := utils.GenerateTokens(user.ID)
	if err != nil {
		return nil, err
	}

	// Save refresh token
	if err := u.repo.UpdateRefreshToken(user.ID, refresh); err != nil {
		return nil, err
	}

	return &domain.AuthResponse{
		User:         *user,
		AccessToken:  access,
		RefreshToken: refresh,
	}, nil
}

func (u *userUseCase) Login(req *domain.LoginRequest) (*domain.AuthResponse, error) {
	user, err := u.repo.GetByEmail(req.Email)
	if err != nil {
		return nil, errors.New("invalid credentials")
	}

	if err := utils.CheckPassword(user.Password, req.Password); err != nil {
		return nil, errors.New("invalid credentials")
	}

	// Generate tokens
	access, refresh, err := utils.GenerateTokens(user.ID)
	if err != nil {
		return nil, err
	}

	// Save refresh token
	if err := u.repo.UpdateRefreshToken(user.ID, refresh); err != nil {
		return nil, err
	}

	return &domain.AuthResponse{
		User:         *user,
		AccessToken:  access,
		RefreshToken: refresh,
	}, nil
}

func (u *userUseCase) GetByID(id uint) (*domain.User, error) {
	return u.repo.GetByID(id)
}
