package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"
)

func main() {
	// 0. Register unique user
	email := fmt.Sprintf("test%d@example.com", time.Now().UnixNano())
	regPayload := []byte(fmt.Sprintf(`{"name":"Test User","email":"%s","password":"password"}`, email))
	http.Post("http://localhost:8080/api/v1/auth/register", "application/json", bytes.NewBuffer(regPayload))

	// 1. Login
	loginPayload := []byte(fmt.Sprintf(`{"email":"%s","password":"password"}`, email))
	resp, _ := http.Post("http://localhost:8080/api/v1/auth/login", "application/json", bytes.NewBuffer(loginPayload))
	
	var loginRes map[string]interface{}
	json.NewDecoder(resp.Body).Decode(&loginRes)
	token := loginRes["token"].(string)

	// Fetch categories to get a valid category_id
	reqCat, _ := http.NewRequest("GET", "http://localhost:8080/api/v1/categories", nil)
	reqCat.Header.Set("Authorization", "Bearer "+token)
	client := &http.Client{}
	catResp, _ := client.Do(reqCat)
	var catRes []map[string]interface{}
	json.NewDecoder(catResp.Body).Decode(&catRes)
	
	catID := catRes[0]["id"].(float64)

	// 2. Create Transaction
	txPayload := []byte(fmt.Sprintf(`{"type":"expense","amount":10,"category_id":%d,"date":"2026-07-29"}`, int(catID)))
	req, _ := http.NewRequest("POST", "http://localhost:8080/api/v1/transactions", bytes.NewBuffer(txPayload))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)

	txResp, _ := client.Do(req)
	bodyBytes, _ := io.ReadAll(txResp.Body)
	fmt.Println("Create Res:", string(bodyBytes))
}
