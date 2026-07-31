package main

import (
	"encoding/json"
	"fmt"
	"time"

	"expense-tracker/internal/domain"
)

func main() {
	tx := &domain.Transaction{
		ID:          1,
		UserID:      1,
		Type:        domain.Expense,
		Amount:      100,
		CategoryID:  2,
		Category: domain.Category{
			ID:     2,
			UserID: 1,
			Name:   "Food",
			Color:  "#EF4444",
		},
		Description: "Lunch",
		Date:        time.Now(),
	}

	b, _ := json.MarshalIndent(tx, "", "  ")
	fmt.Println(string(b))
}
