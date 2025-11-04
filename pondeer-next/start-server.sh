#!/bin/bash

echo "🚀 Starting Pondeer Server..."
echo ""

# Kill existing processes
echo "1️⃣  Stopping any running instances..."
pkill -f "next dev" 2>/dev/null
sleep 2

# Clear Next.js cache
echo "2️⃣  Clearing cache..."
rm -rf .next

# Start the server
echo "3️⃣  Starting server on port 3000..."
echo ""
PORT=3000 npm run dev

