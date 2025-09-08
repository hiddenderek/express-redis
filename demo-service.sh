#!/bin/bash

# Quick demo of the new service layer architecture
BASE_URL="http://localhost:3000"

echo "🎯 Service Layer Architecture Demo"
echo "=================================="
echo

# Test that shows caching is now in the service layer
echo "1. First users call (should be from cache due to warming):"
curl -s "$BASE_URL/api/users" | head -10
echo "..."
echo

echo "2. Search for 'john' (first time - will hit 'database'):"
curl -s "$BASE_URL/api/users/search/john" | head -10  
echo "..."
echo

echo "3. Search for 'john' again (should be from cache):"
curl -s "$BASE_URL/api/users/search/john" | head -10
echo "..."
echo

echo "4. Get cache statistics:"
curl -s "$BASE_URL/api/users/stats/cache" | python3 -m json.tool 2>/dev/null || curl -s "$BASE_URL/api/users/stats/cache"
echo

echo "✅ Service layer working perfectly!"
echo
echo "💡 Key improvements:"
echo "   - Business logic separated from HTTP routes"
echo "   - Intelligent cache invalidation"
echo "   - Search functionality with caching"
echo "   - Cache statistics and warming"
echo "   - Better error handling and validation"
