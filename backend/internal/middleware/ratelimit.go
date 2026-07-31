package middleware

import (
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/time/rate"
)

// IPTracker keeps track of rate limiters per IP.
type IPTracker struct {
	mu       sync.RWMutex
	visitors map[string]*visitor
}

type visitor struct {
	limiter  *rate.Limiter
	lastSeen time.Time
}

// NewIPTracker initializes a new IPTracker and a background cleaner.
func NewIPTracker() *IPTracker {
	tracker := &IPTracker{
		visitors: make(map[string]*visitor),
	}
	go tracker.cleanupVisitors()
	return tracker
}

// cleanupVisitors periodically removes visitors that haven't been seen recently.
func (i *IPTracker) cleanupVisitors() {
	for {
		time.Sleep(time.Minute)
		i.mu.Lock()
		for ip, v := range i.visitors {
			if time.Since(v.lastSeen) > 3*time.Minute {
				delete(i.visitors, ip)
			}
		}
		i.mu.Unlock()
	}
}

// getLimiter retrieves or creates a rate limiter for a specific IP.
func (i *IPTracker) getLimiter(ip string, r rate.Limit, b int) *rate.Limiter {
	i.mu.Lock()
	defer i.mu.Unlock()

	v, exists := i.visitors[ip]
	if !exists {
		limiter := rate.NewLimiter(r, b)
		i.visitors[ip] = &visitor{limiter: limiter, lastSeen: time.Now()}
		return limiter
	}

	v.lastSeen = time.Now()
	return v.limiter
}

// RateLimiter is a Gin middleware to limit requests per IP.
// limit: number of requests per second
// burst: maximum burst size
func RateLimiter(tracker *IPTracker, limit rate.Limit, burst int) gin.HandlerFunc {
	return func(c *gin.Context) {
		ip := c.ClientIP()
		limiter := tracker.getLimiter(ip, limit, burst)
		if !limiter.Allow() {
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{"error": "Too many requests"})
			return
		}
		c.Next()
	}
}
