# Safe Contracts Deployment - Ronin Saigon Testnet

**Deployment Date:** January 3, 2026  
**Chain ID:** 2021  
**Network:** Ronin Saigon Testnet  
**Deployer:** 0x09a8f028Ec27F69fc3F606953efa55a6c596372D

---

## 📋 Deployed Contracts

### Core Contracts

| Contract | Address | Explorer |
|----------|---------|----------|
| **SafeL2** | `0xB764E37F9e5460826897Cd7476b5Ed95cf3929f4` | [View](https://saigon-explorer.roninchain.com/address/0xB764E37F9e5460826897Cd7476b5Ed95cf3929f4) |
| **SafeProxyFactory** | `0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92` | [View](https://saigon-explorer.roninchain.com/address/0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92) |
| **CompatibilityFallbackHandler** | `0x1041dbf0f228C6d0202fa16094cDA72B7Cf95399` | [View](https://saigon-explorer.roninchain.com/address/0x1041dbf0f228C6d0202fa16094cDA72B7Cf95399) |

### Utility Contracts

| Contract | Address | Explorer |
|----------|---------|----------|
| **CreateCall** | `0x4d4cd32EaD549424AD279F28E5abC978A368b5E5` | [View](https://saigon-explorer.roninchain.com/address/0x4d4cd32EaD549424AD279F28E5abC978A368b5E5) |
| **MultiSend** | `0x13204446F87CeF9C30a22c4869CfD434C764E158` | [View](https://saigon-explorer.roninchain.com/address/0x13204446F87CeF9C30a22c4869CfD434C764E158) |
| **MultiSendCallOnly** | `0xfb10f913aF7b26938e1599cc53326C93422052BB` | [View](https://saigon-explorer.roninchain.com/address/0xfb10f913aF7b26938e1599cc53326C93422052BB) |
| **SignMessageLib** | `0xA396DE48Ef5A58Cc93e770ED6765b6Fc75Abc7B6` | [View](https://saigon-explorer.roninchain.com/address/0xA396DE48Ef5A58Cc93e770ED6765b6Fc75Abc7B6) |
| **SimulateTxAccessor** | `0xd3f8034Cfd2ee423380E72EC799364bF921A0A72` | [View](https://saigon-explorer.roninchain.com/address/0xd3f8034Cfd2ee423380E72EC799364bF921A0A72) |

---

## 📊 Deployment Statistics

| Metric | Value |
|--------|-------|
| Total Contracts | 8 |
| Total Gas Used | ~5,277,846 |
| Deployment Blocks | 44561375 - 44561397 |
| Time Taken | ~22 blocks |

---

## 🔗 Quick Links

- **RPC URL:** https://saigon-testnet.roninchain.com/rpc
- **Explorer:** https://saigon-explorer.roninchain.com
- **Faucet:** https://faucet.roninchain.com

---

## 📝 Configuration Files

### For safe-config-service

Copy `deployments/2021/chain-config.json` to:
```
safe-config-service/src/chains/2021.json
```

### For safe-transaction-service

Add to `.env`:
```env
RONIN_SAIGON_RPC_URL=https://saigon-testnet.roninchain.com/rpc
RONIN_SAIGON_CHAIN_ID=2021
RONIN_SAIGON_SAFE_MASTER_COPY=0xB764E37F9e5460826897Cd7476b5Ed95cf3929f4
RONIN_SAIGON_PROXY_FACTORY=0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92
```

### For safe-wallet-monorepo (UI)

Add to `apps/web/src/config/chains.ts`:
```typescript
{
  chainId: '2021',
  chainName: 'Ronin Saigon Testnet',
  shortName: 'ronin-saigon',
  nativeCurrency: {
    name: 'RON',
    symbol: 'RON',
    decimals: 18,
  },
  rpcUrl: 'https://saigon-testnet.roninchain.com/rpc',
  blockExplorerUrl: 'https://saigon-explorer.roninchain.com',
}
```

---

## 🧪 Testing

### Create a Test Safe

```typescript
import { ethers } from 'ethers';

const provider = new ethers.JsonRpcProvider('https://saigon-testnet.roninchain.com/rpc');
const proxyFactory = new ethers.Contract(
  '0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92',
  PROXY_FACTORY_ABI,
  provider
);

// Create Safe with 1 owner, threshold 1
const tx = await proxyFactory.createProxyWithNonce(
  '0xB764E37F9e5460826897Cd7476b5Ed95cf3929f4', // SafeL2 singleton
  initializer,
  saltNonce
);
```

### Verify Deployment

```bash
# Check SafeL2 code
curl -X POST https://saigon-testnet.roninchain.com/rpc \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_getCode","params":["0xB764E37F9e5460826897Cd7476b5Ed95cf3929f4","latest"],"id":1}'

# Should return contract bytecode (not 0x)
```

---

## 🎯 Next Steps

1. ✅ **Verify Contracts** on Ronin Explorer (if supported)
2. ✅ **Update safe-config-service** with chain config
3. ✅ **Deploy safe-transaction-service** for Ronin
4. ✅ **Update UI** to support Ronin network
5. ✅ **Test Safe creation** on Ronin Saigon
6. ✅ **Deploy to Ronin Mainnet** (chainId: 2020) when ready

---

## 📦 Files Generated

```
deployments/2021/
├── addresses.json          # Contract addresses + deployment info
├── chain-config.json       # Safe config service format
└── DEPLOYMENT.md          # This file
```

---

## ⚠️ Important Notes

- These contracts are deployed on **TESTNET** only
- Use testnet RON from faucet for testing
- Before mainnet deployment, ensure thorough testing
- Keep private keys secure
- Document any custom modifications

---

## 📞 Support

- **Safe Documentation:** https://docs.safe.global
- **Ronin Documentation:** https://docs.roninchain.com
- **GitHub Issues:** Create issue in safe-deployment repo

---

**Deployment Completed Successfully!** ✅

