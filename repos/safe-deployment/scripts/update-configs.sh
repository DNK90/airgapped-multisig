#!/bin/bash

# Safe Deployment - Auto Update Configs Script
#
# This script automatically updates all Safe service configs with
# Ronin Saigon deployment addresses

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEPLOYMENT_DIR="$SCRIPT_DIR/../deployments/2021"
REPO_ROOT="$SCRIPT_DIR/../../.."

echo "🔧 Safe Config Updater - Ronin Saigon"
echo "======================================"
echo ""

# Check if deployment exists
if [ ! -f "$DEPLOYMENT_DIR/addresses.json" ]; then
    echo "❌ Deployment not found at $DEPLOYMENT_DIR/addresses.json"
    exit 1
fi

echo "✅ Found deployment at $DEPLOYMENT_DIR"
echo ""

# Read addresses from JSON
SAFE_L2=$(cat "$DEPLOYMENT_DIR/addresses.json" | grep -A 1 '"SafeL2"' | grep '"address"' | cut -d'"' -f4)
PROXY_FACTORY=$(cat "$DEPLOYMENT_DIR/addresses.json" | grep -A 1 '"SafeProxyFactory"' | grep '"address"' | cut -d'"' -f4)
FALLBACK_HANDLER=$(cat "$DEPLOYMENT_DIR/addresses.json" | grep -A 1 '"CompatibilityFallbackHandler"' | grep '"address"' | cut -d'"' -f4)
CREATE_CALL=$(cat "$DEPLOYMENT_DIR/addresses.json" | grep -A 1 '"CreateCall"' | grep '"address"' | cut -d'"' -f4)
MULTI_SEND=$(cat "$DEPLOYMENT_DIR/addresses.json" | grep -A 1 '"MultiSend"' | grep '"address"' | cut -d'"' -f4)
MULTI_SEND_CALL_ONLY=$(cat "$DEPLOYMENT_DIR/addresses.json" | grep -A 1 '"MultiSendCallOnly"' | grep '"address"' | cut -d'"' -f4)
SIGN_MESSAGE_LIB=$(cat "$DEPLOYMENT_DIR/addresses.json" | grep -A 1 '"SignMessageLib"' | grep '"address"' | cut -d'"' -f4)
SIMULATE_TX=$(cat "$DEPLOYMENT_DIR/addresses.json" | grep -A 1 '"SimulateTxAccessor"' | grep '"address"' | cut -d'"' -f4)

echo "📋 Contract Addresses:"
echo "  SafeL2: $SAFE_L2"
echo "  ProxyFactory: $PROXY_FACTORY"
echo "  FallbackHandler: $FALLBACK_HANDLER"
echo ""

# 1. Update safe-config-service
echo "1️⃣  Updating safe-config-service..."
CONFIG_SERVICE_DIR="$REPO_ROOT/safe-config-service/src/chains"

if [ -d "$CONFIG_SERVICE_DIR" ]; then
    cp "$DEPLOYMENT_DIR/chain-config.json" "$CONFIG_SERVICE_DIR/2021.json"
    echo "   ✅ Copied chain config to safe-config-service"
else
    echo "   ⚠️  safe-config-service not found, skipping"
fi

# 2. Update safe-transaction-service
echo "2️⃣  Updating safe-transaction-service..."
TX_SERVICE_ENV="$REPO_ROOT/safe-transaction-service/.env.ronin-saigon"

if [ -d "$REPO_ROOT/safe-transaction-service" ]; then
    cat > "$TX_SERVICE_ENV" << EOF
# Ronin Saigon Configuration
# Auto-generated on $(date)

ETHEREUM_NODE_URL=https://saigon-testnet.roninchain.com/rpc
ETHEREUM_TRACING_NODE_URL=https://saigon-testnet.roninchain.com/rpc

# Chain ID
CHAIN_ID=2021

# Contract Addresses
SAFE_CONTRACT_ADDRESS=$SAFE_L2
SAFE_L2_CONTRACT_ADDRESS=$SAFE_L2
PROXY_FACTORY_ADDRESS=$PROXY_FACTORY
MULTI_SEND_ADDRESS=$MULTI_SEND
MULTI_SEND_CALL_ONLY_ADDRESS=$MULTI_SEND_CALL_ONLY
FALLBACK_HANDLER_ADDRESS=$FALLBACK_HANDLER

# Explorer
ETHERSCAN_API_URL=https://saigon-explorer.roninchain.com/api
EOF
    echo "   ✅ Created .env.ronin-saigon for safe-transaction-service"
else
    echo "   ⚠️  safe-transaction-service not found, skipping"
fi

# 3. Update safe-wallet-monorepo
echo "3️⃣  Updating safe-wallet-monorepo..."
WALLET_CONFIG="$REPO_ROOT/safe-wallet-monorepo/apps/web/src/config/chains/ronin-saigon.ts"

if [ -d "$REPO_ROOT/safe-wallet-monorepo/apps/web/src/config" ]; then
    mkdir -p "$(dirname "$WALLET_CONFIG")"
    cat > "$WALLET_CONFIG" << EOF
// Ronin Saigon Testnet Configuration
// Auto-generated on $(date)

export const RONIN_SAIGON = {
  chainId: '2021',
  chainName: 'Ronin Saigon Testnet',
  shortName: 'ronin-saigon',
  l2: true,
  nativeCurrency: {
    name: 'RON',
    symbol: 'RON',
    decimals: 18,
  },
  rpcUrl: 'https://saigon-testnet.roninchain.com/rpc',
  blockExplorerUrl: 'https://saigon-explorer.roninchain.com',
  contracts: {
    safeSingleton: '$SAFE_L2',
    safeProxyFactory: '$PROXY_FACTORY',
    multiSend: '$MULTI_SEND',
    multiSendCallOnly: '$MULTI_SEND_CALL_ONLY',
    fallbackHandler: '$FALLBACK_HANDLER',
    signMessageLib: '$SIGN_MESSAGE_LIB',
    createCall: '$CREATE_CALL',
    simulateTxAccessor: '$SIMULATE_TX',
  },
}
EOF
    echo "   ✅ Created ronin-saigon.ts for safe-wallet-monorepo"
else
    echo "   ⚠️  safe-wallet-monorepo not found, skipping"
fi

echo ""
echo "======================================"
echo "✅ Config update complete!"
echo ""
echo "📝 Next steps:"
echo "  1. Review generated config files"
echo "  2. Restart services to load new configs"
echo "  3. Test Safe creation on Ronin Saigon"
echo ""
echo "📂 Generated files:"
echo "  - $CONFIG_SERVICE_DIR/2021.json"
echo "  - $TX_SERVICE_ENV"
echo "  - $WALLET_CONFIG"
echo ""

