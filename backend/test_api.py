import requests
import json
import time

email = f"test_{int(time.time())}@example.com"
password = "password123"

# Register
res = requests.post("http://localhost:8080/api/v1/auth/register", json={
    "name": "User",
    "email": email,
    "password": password
})

# Login
res = requests.post("http://localhost:8080/api/v1/auth/login", json={
    "email": email,
    "password": password
})
token = res.json()["access_token"]

# Create custom category
res = requests.post("http://localhost:8080/api/v1/categories", headers={"Authorization": f"Bearer {token}"}, json={
    "name": "My Custom Cat",
    "color": "#123456"
})
print("Create Category:", res.status_code)
cat_id = res.json()["id"]

# Create transaction with custom category
res = requests.post("http://localhost:8080/api/v1/transactions", headers={"Authorization": f"Bearer {token}"}, json={
    "type": "expense",
    "amount": 10,
    "category_id": cat_id,
    "date": "2026-07-29"
})
print("Create Transaction:", res.status_code)
print(json.dumps(res.json(), indent=2))
