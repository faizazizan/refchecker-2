import requests

# Test the backend
print("Testing backend...")

# Test health endpoint
try:
    response = requests.get("http://localhost:8000/health")
    print(f"✓ Health check: {response.json()}")
except Exception as e:
    print(f"✗ Health check failed: {e}")

# Test with a simple PDF (we'll create a minimal one)
print("\nTesting citation extraction...")
print("Please upload a PDF through the frontend at http://localhost:3000")
print("\nIf you encounter an error, please share:")
print("1. The error message from the browser console (F12)")
print("2. The error message from the backend terminal")
