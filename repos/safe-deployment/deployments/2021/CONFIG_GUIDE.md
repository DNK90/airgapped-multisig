# 🔧 How to Use Config Files

**Deployment:** Ronin Saigon Testnet (ChainId: 2021)  
**Date:** January 3, 2026

---

## 📂 Files in This Directory

| File | Purpose | For Service |
|------|---------|-------------|
| `addresses.json` | Contract addresses + metadata | All services (reference) |
| `chain-config.json` | Chain configuration | safe-config-service |
| `safe-transaction-service.env` | **Ready-to-use .env** | **safe-transaction-service** ✅ |
| `.env.services` | Reference with prefixed vars | Documentation only |
| `DEPLOYMENT.md` | Deployment details | Documentation |
| `README.md` | This file | Guide |

---

## 🎯 For Each Service

### 1. safe-transaction-service

**Use:** `safe-transaction-service.env`

**Setup:**
```bash
# Copy to safe-transaction-service
cp safe-transaction-service.env \
   ../../safe-transaction-service/.env

# Or rename and use
cd ../../safe-transaction-service
cp ../safe-deployment/deployments/2021/safe-transaction-service.env .env

# Edit as needed
nano .env
```

**Why this file?**
- ✅ Uses standard variable names (no prefix)
- ✅ Includes all required Django settings
- ✅ Has correct database, Redis, Celery config
- ✅ Contract addresses in expected format
- ✅ Ready to use immediately

**Variables included:**
```env
ETHEREUM_NODE_URL=https://saigon-testnet.roninchain.com/rpc
SAFE_CONTRACT_ADDRESS=0xB764E37F9e5460826897Cd7476b5Ed95cf3929f4
SAFE_PROXY_FACTORY_ADDRESS=0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92
# ... and more
```

---

### 2. safe-config-service

**Use:** `chain-config.json`

**Setup:**
```bash
# Copy to config service chains directory
cp chain-config.json \
   ../../safe-config-service/src/chains/2021.json

# Or add to database
psql safe_config -c "
INSERT INTO chains (chain_id, name, rpc_uri, ...)
SELECT * FROM json_populate_record(null::chains, 
  pg_read_file('chain-config.json')::json
);
"
```

**Why this file?**
- ✅ Exact format expected by safe-config-service
- ✅ Includes all chain metadata
- ✅ Contract addresses in correct structure
- ✅ Features, theme, currency all configured

---

### 3. safe-wallet-monorepo (UI)

**Use:** Extract from `chain-config.json`

**Setup:**
```typescript
// apps/web/src/config/chains/ronin-saigon.ts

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
  rpcUri: {
    value: 'https://saigon-testnet.roninchain.com/rpc',
  },
  blockExplorerUriTemplate: {
    address: 'https://saigon-explorer.roninchain.com/address/{{address}}',
    txHash: 'https://saigon-explorer.roninchain.com/tx/{{txHash}}',
  },
  contracts: {
    safeSingletonAddress: '0xB764E37F9e5460826897Cd7476b5Ed95cf3929f4',
    safeProxyFactoryAddress: '0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92',
    multiSendAddress: '0x13204446F87CeF9C30a22c4869CfD434C764E158',
    multiSendCallOnlyAddress: '0xfb10f913aF7b26938e1599cc53326C93422052BB',
    fallbackHandlerAddress: '0x1041dbf0f228C6d0202fa16094cDA72B7Cf95399',
    // ... etc
  },
}
```

---

### 4. safe-client-gateway

**Use:** Environment variables

**Setup:**
```bash
# Add to .env
RONIN_SAIGON_TRANSACTION_SERVICE_URL=http://localhost:8000
RONIN_SAIGON_CONFIG_SERVICE_URL=http://localhost:3000

# Or in config/chains.ts
export const CHAIN_CONFIGS = {
  '2021': {
    transactionServiceUrl: process.env.RONIN_SAIGON_TRANSACTION_SERVICE_URL,
    configServiceUrl: process.env.RONIN_SAIGON_CONFIG_SERVICE_URL,
  }
}
```

---

## ⚠️ Important Notes

### `.env.services` vs `safe-transaction-service.env`

**`.env.services` (Prefixed - REFERENCE ONLY):**
```env
RONIN_SAIGON_SAFE_MASTER_COPY=0xB764E37F9e5460826897Cd7476b5Ed95cf3929f4
RONIN_SAIGON_PROXY_FACTORY=0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92
```
❌ **DO NOT use directly** - services won't understand these variable names

**`safe-transaction-service.env` (Standard - READY TO USE):**
```env
SAFE_CONTRACT_ADDRESS=0xB764E37F9e5460826897Cd7476b5Ed95cf3929f4
SAFE_PROXY_FACTORY_ADDRESS=0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92
```
✅ **USE THIS** - correct variable names for safe-transaction-service

---

## 🚀 Quick Start Guide

### Option 1: safe-transaction-service

```bash
# 1. Copy ready-to-use env file
cd repos/safe-transaction-service
cp ../safe-deployment/deployments/2021/safe-transaction-service.env .env

# 2. Setup database
docker-compose up -d db redis rabbitmq

# 3. Run migrations
python manage.py migrate

# 4. Start service
python manage.py runserver
```

### Option 2: safe-config-service

```bash
# 1. Copy chain config
cd repos/safe-config-service
cp ../safe-deployment/deployments/2021/chain-config.json \
   src/chains/2021.json

# 2. Restart service
npm run start
```

---

## 📋 Contract Addresses (Quick Reference)

```
SafeL2:              0xB764E37F9e5460826897Cd7476b5Ed95cf3929f4
ProxyFactory:        0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92
FallbackHandler:     0x1041dbf0f228C6d0202fa16094cDA72B7Cf95399
MultiSend:           0x13204446F87CeF9C30a22c4869CfD434C764E158
MultiSendCallOnly:   0xfb10f913aF7b26938e1599cc53326C93422052BB
SignMessageLib:      0xA396DE48Ef5A58Cc93e770ED6765b6Fc75Abc7B6
CreateCall:          0x4d4cd32EaD549424AD279F28E5abC978A368b5E5
SimulateTxAccessor:  0xd3f8034Cfd2ee423380E72EC799364bF921A0A72
```

---

## ✅ Summary

**For safe-transaction-service:**
- ✅ Use `safe-transaction-service.env` (no prefix)
- ✅ Copy to `safe-transaction-service/.env`
- ✅ Ready to use immediately

**For safe-config-service:**
- ✅ Use `chain-config.json`
- ✅ Copy to `src/chains/2021.json`

**For safe-wallet-monorepo:**
- ✅ Extract from `chain-config.json`
- ✅ Create TypeScript config file

**DO NOT use `.env.services` directly** - it's for reference only!

---

**Questions?** Check `DEPLOYMENT.md` for detailed documentation.

