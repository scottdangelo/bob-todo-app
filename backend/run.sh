#!/bin/bash

# Todo App Backend - Quick Start Script

echo "🚀 Starting Todo App Backend Setup..."
echo ""

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
    echo "✅ Virtual environment created"
else
    echo "✅ Virtual environment already exists"
fi

echo ""
echo "🔧 Activating virtual environment..."
source venv/bin/activate

echo ""
echo "📥 Installing dependencies..."
pip install -r requirements.txt

echo ""
echo "🎯 Starting Flask application..."
echo "API will be available at: http://localhost:5000"
echo "Press Ctrl+C to stop the server"
echo ""

python app.py

# Made with Bob
