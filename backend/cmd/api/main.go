package main

import (
	"log"
	"os"
	"time"

	"expense-tracker/internal/config"
	deliveryHttp "expense-tracker/internal/delivery/http"
	"expense-tracker/internal/middleware"
	"expense-tracker/internal/repository"
	"expense-tracker/internal/seed"
	"expense-tracker/internal/usecase"
	_ "expense-tracker/docs"

	"github.com/gin-gonic/gin"
	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"
	"go.uber.org/zap"
	"gorm.io/gorm"
)

// @title Marcari Expense Tracker API
// @version 1.0
// @description REST API for Marcari Expense Tracker
// @host localhost:8080
// @BasePath /api/v1
// @securityDefinitions.apikey BearerAuth
// @in header
// @name Authorization

func connectWithRetry(cfg config.Config) (*gorm.DB, error) {
	var db *gorm.DB
	var err error
	for i := 1; i <= 10; i++ {
		db, err = repository.NewPostgresDB(cfg)
		if err == nil {
			log.Println("Successfully connected to database")
			return db, nil
		}
		log.Printf("Database not ready (attempt %d/10): %v. Retrying in 3s...", i, err)
		time.Sleep(3 * time.Second)
	}
	return nil, err
}

func main() {
	cfg := config.LoadConfig()

	db, err := connectWithRetry(cfg)
	if err != nil {
		log.Fatalf("Failed to connect to database after retries: %v", err)
	}

	sqlDB, err := db.DB()
	if err == nil {
		defer sqlDB.Close()
	}

	// Seed Database if SEED_DB is true
	if os.Getenv("SEED_DB") == "true" {
		seed.SeedDatabase(db)
	}

	catRepo := repository.NewCategoryRepository(db)
	catUseCase := usecase.NewCategoryUseCase(catRepo)

	userRepo := repository.NewUserRepository(db)
	userUseCase := usecase.NewUserUseCase(userRepo, catRepo)

	txRepo := repository.NewTransactionRepository(db)
	txUseCase := usecase.NewTransactionUseCase(txRepo)

	budgetRepo := repository.NewBudgetRepository(db)
	budgetUseCase := usecase.NewBudgetUseCase(budgetRepo)

	analyticsRepo := repository.NewAnalyticsRepository(db)
	analyticsUseCase := usecase.NewAnalyticsUseCase(analyticsRepo)

	// Initialize Zap logger
	logger, _ := zap.NewProduction()
	defer logger.Sync()

	r := gin.New()
	r.Use(gin.Recovery())
	r.Use(middleware.ZapLogger(logger))

	// Initialize IP rate limiter tracker
	ipTracker := middleware.NewIPTracker()
	// Rate limit: 100 requests per second with a burst of 200
	r.Use(middleware.RateLimiter(ipTracker, 100, 200))

	// CORS middleware
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	deliveryHttp.SetupRoutes(r, userUseCase, userRepo, txUseCase, catUseCase, budgetUseCase, analyticsUseCase)

	// Swagger route
	r.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler))

	log.Printf("Server starting on port %s", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatalf("Server failed to start: %v", err)
	}
}
