#!/bin/bash

# Free Palm Nail Studio - Local Developer Bootstrapper
echo "=========================================================="
echo "🌴 Free Palm AI Nail Studio - Starting Development Server"
echo "=========================================================="

# Check if node_modules are present, otherwise advise installation
if [ ! -d "node_modules" ]; then
    echo "⚠️ node_modules not found. Run 'npm install' before starting."
    exit 1
fi

# Run Express server with TSX for local hot reloading
export NODE_ENV=development
export PORT=3000

echo "🚀 Launching backend API and Vite bundler on port 3000..."
npm run dev
