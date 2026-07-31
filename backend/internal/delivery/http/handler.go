package http

import (
	"net/http"

	"expense-tracker/internal/delivery/http/middleware"
	"expense-tracker/internal/domain"
	"expense-tracker/pkg/utils"

	"github.com/gin-gonic/gin"
)

func SetupRoutes(r *gin.Engine, userUseCase domain.UserUseCase, userRepo domain.UserRepository, txUseCase domain.TransactionUseCase, catUseCase domain.CategoryUseCase, budgetUseCase domain.BudgetUseCase, analyticsUseCase domain.AnalyticsUseCase) {
	api := r.Group("/api/v1")
	
	// Public routes
	api.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	auth := api.Group("/auth")
	{
		auth.POST("/register", func(c *gin.Context) {
			var req domain.RegisterRequest
			if err := c.ShouldBindJSON(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}

			res, err := userUseCase.Register(&req)
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}
			c.JSON(http.StatusCreated, res)
		})

		auth.POST("/login", func(c *gin.Context) {
			var req domain.LoginRequest
			if err := c.ShouldBindJSON(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}

			res, err := userUseCase.Login(&req)
			if err != nil {
				c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
				return
			}
			c.JSON(http.StatusOK, res)
		})

		auth.POST("/refresh", func(c *gin.Context) {
			var req struct {
				RefreshToken string `json:"refresh_token" binding:"required"`
			}
			if err := c.ShouldBindJSON(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
				return
			}

			claims, err := utils.ValidateRefreshToken(req.RefreshToken)
			if err != nil {
				c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid refresh token"})
				return
			}

			userID := uint(claims["sub"].(float64))

			user, err := userRepo.GetByID(userID)
			if err != nil || user.RefreshToken != req.RefreshToken {
				c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid refresh token"})
				return
			}

			access, refresh, err := utils.GenerateTokens(userID)
			if err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate tokens"})
				return
			}

			userRepo.UpdateRefreshToken(userID, refresh)

			c.JSON(http.StatusOK, gin.H{
				"access_token":  access,
				"refresh_token": refresh,
			})
		})
	}

	// Protected routes
	protected := api.Group("/")
	protected.Use(middleware.AuthMiddleware())
	{
		protected.GET("/me", func(c *gin.Context) {
			userID := c.MustGet("userID").(uint)
			user, err := userUseCase.GetByID(userID)
			if err != nil {
				c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
				return
			}
			c.JSON(http.StatusOK, user)
		})

		// Transaction routes
		txHandler := NewTransactionHandler(txUseCase)
		transactions := protected.Group("/transactions")
		{
			transactions.POST("", txHandler.Create)
			transactions.GET("", txHandler.List)
			transactions.GET("/:id", txHandler.GetByID)
			transactions.PUT("/:id", txHandler.Update)
			transactions.DELETE("/:id", txHandler.Delete)
		}

		// Category routes
		catHandler := NewCategoryHandler(catUseCase)
		categories := protected.Group("/categories")
		{
			categories.POST("", catHandler.Create)
			categories.GET("", catHandler.List)
			categories.PUT("/:id", catHandler.Update)
			categories.DELETE("/:id", catHandler.Delete)
		}

		// Budget routes
		budgetHandler := NewBudgetHandler(budgetUseCase)
		budgets := protected.Group("/budgets")
		{
			budgets.POST("", budgetHandler.Create)
			budgets.GET("", budgetHandler.List)
			budgets.GET("/summary", budgetHandler.Summary)
			budgets.PUT("/:id", budgetHandler.Update)
			budgets.DELETE("/:id", budgetHandler.Delete)
		}

		// Analytics routes
		analyticsHandler := NewAnalyticsHandler(analyticsUseCase)
		analytics := protected.Group("/analytics")
		{
			analytics.GET("/summary", analyticsHandler.Summary)
			analytics.GET("/monthly", analyticsHandler.Monthly)
			analytics.GET("/categories", analyticsHandler.Categories)
			analytics.GET("/weekly", analyticsHandler.Weekly)
			analytics.GET("/trend", analyticsHandler.Trend)
		}
	}
}

