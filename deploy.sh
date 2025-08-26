#!/bin/bash

# BudgetBook Deployment Script
# This script builds and optionally deploys the application

echo "🚀 Starting BudgetBook deployment process..."

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo "❌ Firebase CLI not found. Install it with: npm install -g firebase-tools"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Run tests
echo "🧪 Running tests..."
npm test run

if [ $? -ne 0 ]; then
    echo "❌ Tests failed. Deployment aborted."
    exit 1
fi

# Build the application
echo "🔨 Building application..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed. Deployment aborted."
    exit 1
fi

echo "✅ Build completed successfully!"

# Ask if user wants to deploy to Firebase
read -p "🔥 Do you want to deploy to Firebase Hosting? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🚀 Deploying to Firebase..."
    firebase deploy
    if [ $? -eq 0 ]; then
        echo "✅ Deployment successful!"
        echo "🌐 Your app should be available at your Firebase hosting URL"
    else
        echo "❌ Deployment failed"
        exit 1
    fi
else
    echo "📁 Build files are ready in the 'dist' directory"
    echo "💡 You can deploy manually using: firebase deploy"
fi

echo "🎉 Deployment process completed!"
