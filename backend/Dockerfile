# Stage 1: Build the application
FROM golang:1.26-alpine AS builder

WORKDIR /app

# Install dependencies
COPY go.mod go.sum ./
RUN go mod download

# Copy the rest of the application code
COPY . .

# Build the application
RUN CGO_ENABLED=0 GOOS=linux go build -o main ./cmd/api

# Stage 2: Final lightweight image
FROM alpine:latest

# Create a non-root user and group
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /home/appuser

# Copy binary from builder
COPY --from=builder /app/main .

# Ensure the binary is executable and owned by the non-root user
RUN chown -R appuser:appgroup /home/appuser && \
    chmod +x ./main

# Switch to the non-root user
USER appuser

EXPOSE 8080
CMD ["./main"]
