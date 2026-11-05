import requests
import sys
import time

URL = "http://localhost:5001/api/health"

print("--- 1. Testing API Route (GET /api/health) ---")
res = requests.get(URL)
print(f"Status: {res.status_code}")
print(f"Body: {res.json()}")

print("\n--- 2. Testing Security Headers ---")
headers = res.headers
expected_headers = [
    "X-Content-Type-Options",
    "X-Frame-Options",
    "Referrer-Policy",
    "Permissions-Policy",
    "Strict-Transport-Security"
]
for h in expected_headers:
    if h in headers:
        print(f"[OK] {h}: {headers[h]}")
    else:
        print(f"[FAIL] Missing: {h}")

print("\n--- 3. Testing CORS ---")
cors_res = requests.options(URL, headers={
    "Origin": "http://localhost:5173",
    "Access-Control-Request-Method": "GET"
})
print(f"CORS Status: {cors_res.status_code}")
for k, v in cors_res.headers.items():
    if "access-control" in k.lower():
        print(f"{k}: {v}")

print("\n--- 4. Testing Rate Limiting (125 requests) ---")
rate_limited = False
s = requests.Session()
for i in range(1, 126):
    r = s.get(URL, timeout=5)
    if i % 25 == 0:
        print(f"Sent {i} requests...")
    if r.status_code == 429:
        print(f"[OK] Hit Rate Limit (429 Too Many Requests) at request {i}")
        rate_limited = True
        break
if not rate_limited:
    print("[FAIL] Did not hit rate limit.")
