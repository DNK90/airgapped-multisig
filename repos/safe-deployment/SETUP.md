# 🚀 Safe Deployment Setup Guide

## Quick Start (5 minutes)

### 1. Install Dependencies

```bash
cd /Users/kien.dang/coding/safe-global/safe-multisig-airgapped-project/repos/safe-deployment

# Install packages
yarn install
# or
npm install
```

### 2. Setup Private Key

```bash
# Copy example env file
cp .env.example .env

# Edit .env file
nano .env
```

**Add your private key to `.env`:**
```env
DEPLOYER_PRIVATE_KEY=your_private_key_without_0x_prefix
```

⚠️ **IMPORTANT:** 
- Remove `0x` prefix from private key
- Never commit `.env` file to Git
- Make sure account has RON for gas on Ronin Saigon

### 3. Get Testnet RON

Visit Ronin faucet to get testnet RON:
- **Faucet:** https://faucet.roninchain.com
- Connect your wallet (deployer address)
- Get testnet RON for gas

### 4. Setup Contracts

```bash
# Link Safe contracts
ln -s ../safe-smart-account/contracts ./contracts

# Or copy if you want independent version
# cp -r ../safe-smart-account/contracts ./contracts
```

### 5. Compile Contracts

```bash
yarn compile
```

### 6. Deploy to Ronin Saigon

```bash
yarn deploy:ronin-saigon
```

## Expected Output

```
🚀 Safe Contracts Deployment
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📡 Network: ronin-saigon
🔗 Chain ID: 2021
👤 Deployer: 0x...
💰 Balance: 10.5 RON
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏗️  Deploying Safe Contracts...

📦 Deploying SafeL2...
  ✅ SafeL2 deployed to: 0x...
  📝 Tx hash: 0x...
  ⛽ Gas used: 2841563

📦 Deploying SafeProxyFactory...
  ✅ SafeProxyFactory deployed to: 0x...
  ...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ All contracts deployed successfully!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 Deployment Summary:

SafeL2:
  Address: 0x...
SafeProxyFactory:
  Address: 0x...
...

💾 Deployment info saved to: deployments/2021/addresses.json

📝 Next steps:
  1. Verify contracts: yarn verify:ronin-saigon
  2. Update config files with addresses
  3. Test deployment by creating a Safe
```

## Deployment Artifacts

After successful deployment:

```
deployments/
└── 2021/                          # Chain ID
    └── addresses.json             # All deployed addresses
```

**addresses.json example:**
```json
{
  "chainId": "2021",
  "network": "ronin-saigon",
  "deployedAt": "2026-01-03T12:00:00.000Z",
  "deployer": "0x...",
  "contracts": {
    "SafeL2": {
      "address": "0x...",
      "txHash": "0x...",
      "blockNumber": 123456,
      "gasUsed": "2841563"
    },
    "SafeProxyFactory": {
      "address": "0x...",
      ...
    }
  }
}
```

## Troubleshooting

### ❌ "DEPLOYER_PRIVATE_KEY not set"

```bash
# Check .env file exists
ls -la .env

# If not, copy from example
cp .env.example .env

# Edit and add your private key
nano .env
```

### ❌ "Insufficient funds"

```bash
# Get testnet RON from faucet
# https://faucet.roninchain.com

# Check your balance
npx hardhat run scripts/check-balance.ts --network ronin-saigon
```

### ❌ "Contract not found"

```bash
# Make sure contracts are linked/copied
ls -la contracts/

# If missing, link Safe contracts
ln -s ../repos/safe-smart-account/contracts ./contracts

# Compile contracts
yarn compile
```

### ❌ "Network connection failed"

```bash
# Test RPC connection
curl -X POST https://saigon-testnet.roninchain.com/rpc \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'

# Should return latest block number
```

## Deploy to Other Chains

### Step 1: Create chain config

```bash
# Copy template
cp config/chains/template.json config/chains/my-chain.json

# Edit config
nano config/chains/my-chain.json
```

### Step 2: Add network to hardhat.config.ts

```typescript
networks: {
  "my-chain": {
    url: process.env.MY_CHAIN_RPC,
    chainId: 12345,
    accounts: DEPLOYER_PRIVATE_KEY ? [DEPLOYER_PRIVATE_KEY] : [],
  },
}
```

### Step 3: Add deployment script

```json
// In package.json
"scripts": {
  "deploy:my-chain": "hardhat run scripts/deploy.ts --network my-chain"
}
```

### Step 4: Deploy

```bash
yarn deploy:my-chain
```

## Security Checklist

- [ ] Private key stored securely in `.env`
- [ ] `.env` added to `.gitignore`
- [ ] Never commit private keys
- [ ] Test on testnet first
- [ ] Verify contracts after deployment
- [ ] Use hardware wallet for mainnet

## Next Steps

After deployment:
1. ✅ Verify contracts on explorer
2. ✅ Create test Safe wallet
3. ✅ Update Safe config service
4. ✅ Update Transaction service
5. ✅ Test with UI

---

**Need help?** Check the main README.md or open an issue.

