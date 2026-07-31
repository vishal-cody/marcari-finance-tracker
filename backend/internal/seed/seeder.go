package seed

import (
	"log"
	"time"

	"expense-tracker/internal/domain"
	"expense-tracker/pkg/utils"

	"gorm.io/gorm"
)

// SeedDatabase populates the database with initial demo data if it's empty.
func SeedDatabase(db *gorm.DB) {
	var count int64
	db.Model(&domain.User{}).Count(&count)

	if count > 0 {
		log.Println("Database already seeded, skipping.")
		return
	}

	log.Println("Seeding database with demo data...")

	// 1. Create User
	hashedPassword, _ := utils.HashPassword("password123")
	user := domain.User{
		Email:    "demo@marcari.com",
		Password: hashedPassword,
	}
	db.Create(&user)

	// 2. Create Categories
	categories := []domain.Category{
		{UserID: user.ID, Name: "Housing", Color: "#3B82F6"},
		{UserID: user.ID, Name: "Food", Color: "#10B981"},
		{UserID: user.ID, Name: "Transportation", Color: "#F59E0B"},
		{UserID: user.ID, Name: "Utilities", Color: "#8B5CF6"},
		{UserID: user.ID, Name: "Entertainment", Color: "#EC4899"},
		{UserID: user.ID, Name: "Salary", Color: "#6366F1"},
	}
	for i := range categories {
		db.Create(&categories[i])
	}

	// 3. Create Budgets
	now := time.Now()
	budgets := []domain.Budget{
		{UserID: user.ID, CategoryID: categories[0].ID, Amount: 1500, Month: int(now.Month()), Year: now.Year(), AlertThreshold: 90},
		{UserID: user.ID, CategoryID: categories[1].ID, Amount: 600, Month: int(now.Month()), Year: now.Year(), AlertThreshold: 80},
		{UserID: user.ID, CategoryID: categories[4].ID, Amount: 200, Month: int(now.Month()), Year: now.Year(), AlertThreshold: 80},
	}
	for i := range budgets {
		db.Create(&budgets[i])
	}

	// 4. Create Transactions for the last 6 months
	for monthOffset := 0; monthOffset < 6; monthOffset++ {
		tMonth := now.AddDate(0, -monthOffset, 0)
		
		// Monthly Salary
		db.Create(&domain.Transaction{
			UserID:      user.ID,
			CategoryID:  categories[5].ID,
			Amount:      5000,
			Type:        "income",
			Date:        time.Date(tMonth.Year(), tMonth.Month(), 1, 0, 0, 0, 0, time.UTC),
			Description: "Monthly Salary",
		})

		// Monthly Rent
		db.Create(&domain.Transaction{
			UserID:      user.ID,
			CategoryID:  categories[0].ID,
			Amount:      1500,
			Type:        "expense",
			Date:        time.Date(tMonth.Year(), tMonth.Month(), 2, 0, 0, 0, 0, time.UTC),
			Description: "Rent",
		})

		// Utilities
		db.Create(&domain.Transaction{
			UserID:      user.ID,
			CategoryID:  categories[3].ID,
			Amount:      150,
			Type:        "expense",
			Date:        time.Date(tMonth.Year(), tMonth.Month(), 15, 0, 0, 0, 0, time.UTC),
			Description: "Electricity & Water",
		})

		// Groceries
		db.Create(&domain.Transaction{
			UserID:      user.ID,
			CategoryID:  categories[1].ID,
			Amount:      400,
			Type:        "expense",
			Date:        time.Date(tMonth.Year(), tMonth.Month(), 10, 0, 0, 0, 0, time.UTC),
			Description: "Groceries",
		})

		// Entertainment
		db.Create(&domain.Transaction{
			UserID:      user.ID,
			CategoryID:  categories[4].ID,
			Amount:      120,
			Type:        "expense",
			Date:        time.Date(tMonth.Year(), tMonth.Month(), 20, 0, 0, 0, 0, time.UTC),
			Description: "Movies & Dining out",
		})
	}

	log.Println("Database seeding completed successfully.")
}
