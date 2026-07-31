package repository

import (
	"fmt"
	"log"

	"expense-tracker/internal/config"
	"expense-tracker/internal/domain"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

type postgresUserRepository struct {
	db *gorm.DB
}

func NewPostgresDB(cfg config.Config) (*gorm.DB, error) {
	dsn := fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%s sslmode=disable TimeZone=UTC",
		cfg.DBHost, cfg.DBUser, cfg.DBPassword, cfg.DBName, cfg.DBPort)
	
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		return nil, err
	}

	err = db.AutoMigrate(&domain.User{}, &domain.Category{}, &domain.Budget{}, &domain.Transaction{})
	if err != nil {
		log.Printf("Failed to auto migrate: %v", err)
	}

	return db, nil
}

func NewUserRepository(db *gorm.DB) domain.UserRepository {
	return &postgresUserRepository{db: db}
}

func (r *postgresUserRepository) Create(user *domain.User) error {
	return r.db.Create(user).Error
}

func (r *postgresUserRepository) GetByEmail(email string) (*domain.User, error) {
	var user domain.User
	err := r.db.Where("email = ?", email).First(&user).Error
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *postgresUserRepository) GetByID(id uint) (*domain.User, error) {
	var user domain.User
	err := r.db.First(&user, id).Error
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *postgresUserRepository) UpdateRefreshToken(id uint, token string) error {
	return r.db.Model(&domain.User{}).Where("id = ?", id).Update("refresh_token", token).Error
}
