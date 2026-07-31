package http

import (
	"net/http"
	"strconv"
	"time"

	"expense-tracker/internal/domain"
	"github.com/gin-gonic/gin"
)

// AnalyticsHandler handles HTTP requests for analytics endpoints.
type AnalyticsHandler struct {
	useCase domain.AnalyticsUseCase
}

// NewAnalyticsHandler creates a new AnalyticsHandler.
func NewAnalyticsHandler(useCase domain.AnalyticsUseCase) *AnalyticsHandler {
	return &AnalyticsHandler{useCase: useCase}
}

// Summary returns overall income/expense/balance/savings for the authenticated user.
func (h *AnalyticsHandler) Summary(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	summary, err := h.useCase.GetSummary(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, summary)
}

// Monthly returns monthly income vs expense for a given year.
func (h *AnalyticsHandler) Monthly(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	yearStr := c.DefaultQuery("year", strconv.Itoa(time.Now().Year()))
	year, err := strconv.Atoi(yearStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid year"})
		return
	}
	data, err := h.useCase.GetMonthlyIncomeExpense(userID, year)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// Categories returns expense breakdown by category for a given month/year.
func (h *AnalyticsHandler) Categories(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	now := time.Now()
	monthStr := c.DefaultQuery("month", strconv.Itoa(int(now.Month())))
	yearStr := c.DefaultQuery("year", strconv.Itoa(now.Year()))

	month, err := strconv.Atoi(monthStr)
	if err != nil || month < 1 || month > 12 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid month"})
		return
	}
	year, err := strconv.Atoi(yearStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid year"})
		return
	}

	data, err := h.useCase.GetCategoryBreakdown(userID, month, year)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// Weekly returns weekly spending totals for the last N weeks (default 8).
func (h *AnalyticsHandler) Weekly(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	weeksStr := c.DefaultQuery("weeks", "8")
	weeks, err := strconv.Atoi(weeksStr)
	if err != nil || weeks < 1 {
		weeks = 8
	}
	data, err := h.useCase.GetWeeklySpending(userID, weeks)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// Trend returns monthly income/expense for the last N months (default 12).
func (h *AnalyticsHandler) Trend(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	monthsStr := c.DefaultQuery("months", "12")
	months, err := strconv.Atoi(monthsStr)
	if err != nil || months < 1 {
		months = 12
	}
	data, err := h.useCase.GetMonthlyTrend(userID, months)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}
