#!/bin/bash

# Shopify App Starter Script

echo "🚀 Starting Shopify Dynamic Configurator..."
echo ""

# Check if ngrok is running
if ! curl -s http://127.0.0.1:4040/api/tunnels > /dev/null 2>&1; then
    echo "⚠️  ngrok is not running. Starting ngrok..."
    ngrok http 3000 > /dev/null 2>&1 &
    sleep 3
fi

# Get ngrok URL
NGROK_URL=$(curl -s http://127.0.0.1:4040/api/tunnels | python3 -c "import sys, json; data = json.load(sys.stdin); print(data['tunnels'][0]['public_url'] if data.get('tunnels') else '')" 2>/dev/null)

if [ -z "$NGROK_URL" ]; then
    echo "❌ Could not get ngrok URL"
    exit 1
fi

echo "✅ ngrok URL: $NGROK_URL"
echo ""

# Update .env file
sed -i.bak "s|HOST=.*|HOST=$NGROK_URL|g" .env
sed -i.bak "s|SHOPIFY_APP_URL=.*|SHOPIFY_APP_URL=$NGROK_URL|g" .env

echo "✅ Updated .env file"
echo ""

# Build if needed
if [ ! -d "build" ] || [ ! -f "build/index.js" ]; then
    echo "📦 Building application..."
    npm run build
    echo ""
fi

echo "🚀 Starting Remix server on port 3000..."
echo "📍 Public URL: $NGROK_URL"
echo ""
echo "Next steps:"
echo "  1. Go to: https://partners.shopify.com"
echo "  2. Update App URL to: $NGROK_URL"
echo "  3. Install app to your store"
echo ""
echo "Press Ctrl+C to stop"
echo ""

# Start Remix server
PORT=3000 node build/index.js
