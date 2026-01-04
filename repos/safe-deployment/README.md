# Safe Contracts Deployment

Complete deployment toolkit for Safe (formerly Gnosis Safe) smart contracts on any EVM-compatible chain.

## 📋 Overview

This toolkit allows you to deploy the complete Safe infrastructure independently on any EVM chain, including:
- Ronin Saigon Testnet (primary target)
- Any other EVM-compatible chain (configurable)

## 🏗️ Safe Architecture Components

### Core Contracts (Required)
1. **Safe.sol** (v1.4.1) - Main Safe contract
2. **SafeL2.sol** - Optimized for L2 chains
3. **SafeProxyFactory.sol** - Creates Safe proxies
4. **SimulateTxAccessor.sol** - Transaction simulation
5. **MultiSend.sol** - Batched transactions
6. **MultiSendCallOnly.sol** - Batched calls only
7. **CreateCall.sol** - Create contracts from Safe
8. **SignMessageLib.sol** - EIP-1271 message signing
9. **CompatibilityFallbackHandler.sol** - Compatibility handler

### Libraries
- **SafeMath.sol** - Safe math operations
- **SignatureDecoder.sol** - Signature utilities

### Interfaces
- **ISignatureValidator.sol**
- **IProxy.sol**

## 📦 Directory Structure

```
safe-deployment/
├── config/
│   ├── chains/
│   │   ├── ronin-saigon.json      # Ronin Saigon Testnet
│   │   ├── ronin-mainnet.json     # Ronin Mainnet
│   │   ├── ethereum.json          # Ethereum Mainnet
│   │   └── template.json          # Template for new chains
│   └── deployment.json            # Global deployment config
├── scripts/
│   ├── deploy.ts                  # Main deployment script
│   ├── verify.ts                  # Contract verification
│   ├── setup.ts                   # Post-deployment setup
│   └── utils/
│       ├── logger.ts
│       ├── addresses.ts
│       └── validation.ts
├── deployments/
│   └── [chainId]/
│       ├── addresses.json         # Deployed addresses
│       ├── deployment.log         # Deployment log
│       └── verification.json      # Verification status
├── contracts/                     # Safe smart account repo (submodule)
├── hardhat.config.ts
├── package.json
└── README.md
```

## 🚀 Quick Start

### 1. Prerequisites

```bash
# Node.js 18+
node --version

# Yarn
yarn --version

# Git
git --version
```

### 2. Installation

```bash
cd /Users/kien.dang/coding/safe-global/safe-multisig-airgapped-project

# Create deployment directory
mkdir -p safe-deployment
cd safe-deployment

# Initialize project
yarn init -y

# Install dependencies
yarn add --dev hardhat @nomicfoundation/hardhat-toolbox ethers@6 dotenv
yarn add --dev @openzeppelin/hardhat-upgrades
yarn add --dev hardhat-deploy hardhat-deploy-ethers
```

### 3. Setup Contracts

```bash
# Link to safe-smart-account repo
ln -s ../repos/safe-smart-account contracts

# Or copy if you want independent version
# cp -r ../repos/safe-smart-account contracts
```

### 4. Configuration

Create `.env`:
```env
# Deployment account
DEPLOYER_PRIVATE_KEY=your_private_key_here

# Ronin Saigon Testnet
RONIN_SAIGON_RPC=https://saigon-testnet.roninchain.com/rpc
RONIN_SAIGON_EXPLORER=https://saigon-explorer.roninchain.com

# Optional: Other chains
# ETHEREUM_MAINNET_RPC=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY
# POLYGON_RPC=https://polygon-rpc.com
```

### 5. Deploy

```bash
# Deploy to Ronin Saigon
yarn deploy:ronin-saigon

# Deploy to custom chain
yarn deploy --network custom --config config/chains/my-chain.json

# Deploy specific contracts only
yarn deploy:ronin-saigon --contracts Safe,SafeProxyFactory

# Verify contracts after deployment
yarn verify:ronin-saigon
```

## 📝 Chain Configuration

### Ronin Saigon Testnet Example

`config/chains/ronin-saigon.json`:
```json
{
  "name": "Ronin Saigon Testnet",
  "chainId": 2021,
  "rpc": "https://saigon-testnet.roninchain.com/rpc",
  "explorer": "https://saigon-explorer.roninchain.com",
  "nativeCurrency": {
    "name": "RON",
    "symbol": "RON",
    "decimals": 18
  },
  "faucet": "https://faucet.roninchain.com",
  "gasPrice": "auto",
  "confirmations": 2,
  "deployment": {
    "safeVersion": "1.4.1",
    "deploySafeL2": true,
    "contracts": [
      "SafeL2",
      "SafeProxyFactory",
      "CompatibilityFallbackHandler",
      "CreateCall",
      "MultiSend",
      "MultiSendCallOnly",
      "SignMessageLib",
      "SimulateTxAccessor"
    ]
  }
}
```

## 🎯 Deployment Steps

The deployment script will:

1. **Validate Configuration**
   - Check RPC connection
   - Verify deployer has funds
   - Validate chain ID matches

2. **Deploy Libraries**
   - Deploy any required libraries first

3. **Deploy Core Contracts**
   - SafeL2 (or Safe for L1)
   - SafeProxyFactory
   - Handlers and utilities

4. **Verify Deployments**
   - Check contract code
   - Verify initialization
   - Test proxy creation

5. **Save Addresses**
   - Export deployment addresses
   - Generate deployment report
   - Update config files

6. **Post-Deployment**
   - Create test Safe
   - Verify proxy works
   - Generate documentation

## 📊 Deployment Output

After successful deployment:

```
deployments/2021/addresses.json:
{
  "chainId": 2021,
  "network": "ronin-saigon",
  "deployedAt": "2026-01-03T10:30:00.000Z",
  "deployer": "0x...",
  "contracts": {
    "SafeL2": {
      "address": "0x...",
      "txHash": "0x...",
      "blockNumber": 123456,
      "verified": true
    },
    "SafeProxyFactory": {
      "address": "0x...",
      "txHash": "0x...",
      "blockNumber": 123457,
      "verified": true
    },
    ...
  }
}
```

## 🔧 Advanced Usage

### Custom Chain Deployment

1. Create chain config: `config/chains/my-chain.json`
2. Add network to `hardhat.config.ts`
3. Deploy: `yarn deploy --network my-chain`

### Upgrade Existing Deployment

```bash
# Deploy new version
yarn deploy:ronin-saigon --version 1.5.0

# Migrate existing Safes (if needed)
yarn migrate:ronin-saigon --from 1.4.1 --to 1.5.0
```

### Multi-Chain Deployment

```bash
# Deploy to multiple chains
yarn deploy:all

# Or specific chains
yarn deploy --chains ronin-saigon,ethereum,polygon
```

## 🧪 Testing

```bash
# Test deployment locally
yarn test:deployment

# Test on fork
yarn test:fork:ronin-saigon

# Create test Safe
yarn test:create-safe --network ronin-saigon
```

## 📚 Contract Addresses

After deployment, addresses will be available in:
- `deployments/[chainId]/addresses.json` - Machine readable
- `deployments/[chainId]/README.md` - Human readable
- Safe config service will be updated automatically

## 🔐 Security

- **Private Keys**: Never commit `.env` file
- **Verification**: Always verify contracts on explorer
- **Testing**: Test on testnet first
- **Audits**: Use audited Safe contract versions only

## 🤝 Integration

After deployment, update your services:

1. **Config Service**: Add chain configuration
2. **Transaction Service**: Point to new contracts
3. **Client Gateway**: Update contract addresses
4. **UI**: Add network configuration

## 📖 References

- [Safe Contracts](https://github.com/safe-global/safe-smart-account)
- [Safe Deployments](https://github.com/safe-global/safe-deployments)
- [Hardhat Documentation](https://hardhat.org/docs)
- [Ronin Documentation](https://docs.roninchain.com)

## 🆘 Troubleshooting

### Common Issues

**Insufficient funds**
```bash
# Get testnet RON from faucet
# https://faucet.roninchain.com
```

**RPC errors**
```bash
# Check RPC connection
curl -X POST https://saigon-testnet.roninchain.com/rpc \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'
```

**Deployment failed**
```bash
# Check logs
cat deployments/2021/deployment.log

# Retry specific contract
yarn deploy:ronin-saigon --contracts SafeProxyFactory --force
```

## 📅 Roadmap

- [x] Basic deployment script
- [ ] Multi-chain deployment support
- [ ] Automatic verification
- [ ] Upgrade scripts
- [ ] Integration tests
- [ ] CI/CD pipeline
- [ ] Monitoring dashboard

---

**Ready to deploy Safe contracts independently on any EVM chain!** 🚀

