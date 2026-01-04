#!/bin/bash

# Safe Deployment Quick Setup Script
# This script helps you setup the deployment environment quickly

set -e

echo "🚀 Safe Deployment - Quick Setup"
echo "=================================="
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the safe-deployment directory"
    exit 1
fi

# Step 1: Check if .env exists
if [ -f ".env" ]; then
    echo "✅ .env file already exists"
    read -p "⚠️  Do you want to overwrite it? (y/N): " overwrite
    if [[ ! $overwrite =~ ^[Yy]$ ]]; then
        echo "ℹ️  Skipping .env creation"
    else
        cp .env.example .env
        echo "✅ Created new .env from template"
    fi
else
    cp .env.example .env
    echo "✅ Created .env file from template"
fi

# Step 2: Prompt for private key
echo ""
echo "📝 Please enter your private key:"
echo "⚠️  DO NOT include '0x' prefix"
echo "⚠️  This will be stored in .env file (NOT committed to Git)"
read -sp "Private Key: " private_key
echo ""

# Validate private key (basic check - should be 64 hex characters)
if [ ${#private_key} -ne 64 ]; then
    echo "⚠️  Warning: Private key should be 64 characters (32 bytes)"
    read -p "Continue anyway? (y/N): " continue
    if [[ ! $continue =~ ^[Yy]$ ]]; then
        echo "❌ Setup cancelled"
        exit 1
    fi
fi

# Update .env with private key
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    sed -i '' "s/DEPLOYER_PRIVATE_KEY=.*/DEPLOYER_PRIVATE_KEY=$private_key/" .env
else
    # Linux
    sed -i "s/DEPLOYER_PRIVATE_KEY=.*/DEPLOYER_PRIVATE_KEY=$private_key/" .env
fi

echo "✅ Private key saved to .env"

# Step 3: Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo ""
    echo "📦 Installing dependencies..."
    if command -v yarn &> /dev/null; then
        yarn install
    else
        npm install
    fi
    echo "✅ Dependencies installed"
else
    echo "✅ Dependencies already installed"
fi

# Step 4: Check if contracts are linked
if [ ! -d "contracts" ]; then
    echo ""
    echo "🔗 Linking Safe contracts..."
    ln -s ../safe-smart-account/contracts ./contracts
    echo "✅ Contracts linked"
else
    echo "✅ Contracts already linked"
fi

# Step 5: Compile contracts
echo ""
echo "🔨 Compiling contracts..."
if command -v yarn &> /dev/null; then
    yarn compile
else
    npm run compile
fi

echo ""
echo "=================================="
echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "  1. Get testnet RON from: https://faucet.roninchain.com"
echo "  2. Run deployment: yarn deploy:ronin-saigon"
echo ""
echo "📂 Your private key is stored in: .env"
echo "⚠️  NEVER commit this file to Git!"
echo ""


