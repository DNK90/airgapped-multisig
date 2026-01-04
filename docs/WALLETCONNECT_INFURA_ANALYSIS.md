# WalletConnect & Infura Token Analysis - Safe Wallet Web App

## Tóm tắt

Safe Wallet Web App (`repos/safe-wallet-monorepo/apps/web`) sử dụng 2 services quan trọng:
1. **WalletConnect (WC_PROJECT_ID)** - Để kết nối với external wallets và dApp integrations
2. **Infura Token** - Để tương tác với blockchain qua RPC endpoints

---

## 1. NEXT_PUBLIC_INFURA_TOKEN

### Mục đích
Infura token được sử dụng để tạo RPC connections đến các blockchain networks. Đây là cơ sở hạ tầng quan trọng cho mọi tương tác blockchain.

### Cách hoạt động

**File:** `packages/utils/src/config/constants.ts`
```typescript
export const INFURA_TOKEN = process.env.NEXT_PUBLIC_INFURA_TOKEN || process.env.EXPO_PUBLIC_INFURA_TOKEN || ''
export const SAFE_APPS_INFURA_TOKEN = 
  process.env.NEXT_PUBLIC_SAFE_APPS_INFURA_TOKEN || process.env.EXPO_PUBLIC_SAFE_APPS_INFURA_TOKEN || INFURA_TOKEN
```

**File:** `apps/web/src/hooks/wallets/web3.ts`

#### 1.1. Tạo Read-Only Web3 Provider
```typescript
const formatRpcServiceUrl = ({ authentication, value }: RpcUri, token: string): string => {
  const needsToken = authentication === 'API_KEY_PATH'
  if (needsToken && !token) {
    console.warn('Infura token not set in .env')
    return ''
  }
  return needsToken ? `${value}${token}` : value
}

export const getRpcServiceUrl = (rpcUri: RpcUri): string => {
  return formatRpcServiceUrl(rpcUri, INFURA_TOKEN)
}

export const createWeb3ReadOnly = (chain: Chain, customRpc?: string): JsonRpcProvider | undefined => {
  const url = customRpc || getRpcServiceUrl(chain.rpcUri)
  if (!url) return
  return new JsonRpcProvider(url, Number(chain.chainId), {
    staticNetwork: true,
    batchMaxCount: 3, // Scroll network chỉ support batch size 3
  })
}
```

#### 1.2. Tạo Safe Apps Provider (riêng biệt)
```typescript
export const createSafeAppsWeb3Provider = (chain: Chain, customRpc?: string): JsonRpcProvider | undefined => {
  const url = customRpc || formatRpcServiceUrl(chain.rpcUri, SAFE_APPS_INFURA_TOKEN)
  if (!url) return
  return new JsonRpcProvider(url, undefined, {
    staticNetwork: true,
    batchMaxCount: 3,
  })
}
```

### Use Cases

1. **Wallet Initialization** (`useInitWeb3.ts`)
   - Tạo read-only provider khi switch chain
   - Lấy thông tin blockchain mà không cần user wallet

2. **Safe Creation** (`ReviewStep/index.tsx`, `CreateSafeOnNewChain/index.tsx`)
   - Deploy Safe contracts
   - Estimate gas
   - Check nonce

3. **Transaction Monitoring** (`useSafeCreationData.ts`)
   - Monitor transaction status
   - Get transaction receipts

4. **OFAC Compliance Check** (`store/api/ofac.ts`)
   - Check addresses against OFAC sanctions list
   - Read from blockchain contracts

5. **User Nonce Management**
   ```typescript
   export const getUserNonce = async (userAddress: string): Promise<number> => {
     const web3 = getWeb3ReadOnly()
     if (!web3) return -1
     try {
       return await web3.getTransactionCount(userAddress, 'pending')
     } catch (error) {
       return Promise.reject(error)
     }
   }
   ```

### Quan trọng
- **REQUIRED**: Theo README, variable này là "Required for wallet connection and transacting!"
- Nếu không có Infura token, app sẽ không thể kết nối với blockchain networks
- Có 2 token riêng biệt:
  - `NEXT_PUBLIC_INFURA_TOKEN` - Cho main app
  - `NEXT_PUBLIC_SAFE_APPS_INFURA_TOKEN` - Cho Safe Apps (optional, falls back to main token)

---

## 2. NEXT_PUBLIC_WC_PROJECT_ID

### Mục đích
WalletConnect Project ID được sử dụng cho 2 tính năng chính:
1. **Kết nối với external wallets** (như MetaMask Mobile, Trust Wallet, etc.)
2. **Safe Wallet acting as a wallet** cho dApps khác

### Cách hoạt động

**File:** `apps/web/src/config/constants.ts`
```typescript
export const WC_PROJECT_ID = process.env.NEXT_PUBLIC_WC_PROJECT_ID || ''
```

### Use Case 1: Wallet Connection (User connects wallet TO Safe Wallet)

**File:** `apps/web/src/hooks/wallets/wallets.ts`

```typescript
const walletConnectV2 = (chain: Chain) => {
  // WalletConnect v2 requires a project ID
  if (!WC_PROJECT_ID) {
    return () => null  // Disable WalletConnect nếu không có project ID
  }

  return walletConnect({
    version: 2,
    projectId: WC_PROJECT_ID,
    qrModalOptions: {
      themeVariables: {
        '--wcm-z-index': '1302',
      },
      themeMode: prefersDarkMode() ? 'dark' : 'light',
    },
    requiredChains: [parseInt(chain.chainId)],
    dappUrl: location.origin,
  })
}

const WALLET_MODULES: Partial<{ [_key in WALLET_KEYS]: (chain: Chain) => WalletInit }> = {
  [WALLET_KEYS.INJECTED]: () => injectedWalletModule(),
  [WALLET_KEYS.WALLETCONNECT_V2]: (chain) => walletConnectV2(chain),  // ← User connects wallet
  [WALLET_KEYS.COINBASE]: () => coinbaseModule({ darkMode: prefersDarkMode() }),
  [WALLET_KEYS.LEDGER]: () => ledgerModule(),
  [WALLET_KEYS.PK]: (chain) => pkModule(chain.chainId, chain.rpcUri),
}
```

**Luồng hoạt động:**
1. User clicks "Connect Wallet" trong Safe Wallet
2. Chọn WalletConnect option
3. Scan QR code với mobile wallet (MetaMask, Trust, etc.)
4. Mobile wallet connects đến Safe Wallet để sign transactions

### Use Case 2: Safe as a Wallet (dApps connect TO Safe Wallet)

**File:** `apps/web/src/features/walletconnect/services/WalletConnectWallet.ts`

```typescript
class WalletConnectWallet {
  private web3Wallet: Web3WalletType | null = null

  /**
   * Initialize WalletConnect wallet SDK
   */
  public async init() {
    if (this.web3Wallet) return

    const core = new Core({
      projectId: WC_PROJECT_ID,  // ← Required
      logger: IS_PRODUCTION ? undefined : 'debug',
      customStoragePrefix: LS_NAMESPACE + 'wc_dapp_',  // Isolated storage
    })

    const web3wallet = await WalletKit.init({
      core,
      metadata: SAFE_WALLET_METADATA,  // Safe branding info
    })

    this.web3Wallet = web3wallet
  }

  /**
   * Connect using a wc-URI (from dApp)
   */
  public async connect(uri: string) {
    assertWeb3Wallet(this.web3Wallet)
    return this.web3Wallet.core.pairing.pair({ uri })
  }

  /**
   * Approve session proposal from dApp
   */
  public async approveSession(
    proposal: WalletKitTypes.SessionProposal,
    currentChainId: string,
    safeAddress: string,
    sessionProperties?: ProposalTypes.SessionProperties,
  ) {
    const namespaces = this.getNamespaces(proposal, currentChainId, safeAddress)
    
    const session = await this.web3Wallet.approveSession({
      id: proposal.id,
      namespaces,
      sessionProperties,
    })

    await this.chainChanged(session.topic, currentChainId)
    return session
  }

  /**
   * Update sessions when Safe changes chain/address
   */
  private async updateSession(session: SessionTypes.Struct, chainId: string, safeAddress: string) {
    const newEip155ChainId = getEip155ChainId(chainId)
    const newEip155Account = `${newEip155ChainId}:${safeAddress}`
    
    // Update namespace if chain or account changed
    if (isUnsupportedChain || isNewSessionSafe) {
      // ... update logic
    }
  }

  // Events emitted:
  public async chainChanged(topic: string, chainId: string) { ... }
  public async accountsChanged(topic: string, chainId: string, address: string) { ... }
}
```

**Luồng hoạt động:**
1. User mở một dApp (e.g., Uniswap, OpenSea)
2. dApp hiển thị "Connect Wallet" với WalletConnect option
3. User scan QR code bằng Safe Wallet
4. Safe Wallet acts as the wallet cho dApp
5. dApp request transactions → Safe creates multisig proposals
6. Safe owners approve → Transaction executed

**File:** `apps/web/src/services/safe-wallet-provider/useSafeWalletProvider.tsx`
```typescript
// When Safe changes chain/account, update all WalletConnect sessions
await walletConnectInstance.updateSessions(targetChain.chainId, matchingSafe.address)
```

### Supported Methods & Events

**File:** `apps/web/src/features/walletconnect/constants.ts`
```typescript
export const SAFE_COMPATIBLE_METHODS = [
  'eth_sendTransaction',
  'eth_signTransaction',
  'eth_sign',
  'personal_sign',
  'eth_signTypedData',
  'eth_signTypedData_v4',
  // ... etc
]

export const SAFE_COMPATIBLE_EVENTS = [
  'chainChanged',
  'accountsChanged',
]
```

### Quan trọng
- **OPTIONAL**: Nếu không có WC_PROJECT_ID, WalletConnect features sẽ bị disabled
- App vẫn hoạt động được với injected wallets (browser extensions)
- Cần cho:
  - Mobile wallet connections
  - dApp integrations
  - Cross-device wallet access

---

## 3. So sánh Infura Token vs WalletConnect

| Feature | Infura Token | WalletConnect Project ID |
|---------|--------------|--------------------------|
| **Mục đích** | Blockchain RPC access | Wallet/dApp connection protocol |
| **Required?** | ✅ YES | ❌ Optional (recommended) |
| **Nếu thiếu** | App không connect được blockchain | Chỉ mất WalletConnect features |
| **Alternative** | Custom RPC URLs | Injected wallets only |
| **Use cases** | - Read blockchain data<br>- Send transactions<br>- Smart contract calls | - Connect mobile wallets<br>- Connect to dApps<br>- QR code pairing |
| **Provider** | Infura (ConsenSys) | WalletConnect (Reown) |
| **Free tier** | ✅ 100k requests/day | ✅ Yes |

---

## 4. Setup Instructions

### Lấy Infura Token
1. Đăng ký tại https://infura.io
2. Tạo project mới
3. Copy API Key
4. Add vào `.env`:
   ```bash
   NEXT_PUBLIC_INFURA_TOKEN=your_infura_token_here
   ```

### Lấy WalletConnect Project ID
1. Đăng ký tại https://cloud.walletconnect.com
2. Tạo project mới
3. Copy Project ID
4. Add vào `.env`:
   ```bash
   NEXT_PUBLIC_WC_PROJECT_ID=your_wc_project_id_here
   ```

### Example `.env` file
```bash
NEXT_PUBLIC_INFURA_TOKEN=abc123def456ghi789
NEXT_PUBLIC_WC_PROJECT_ID=xyz789abc123def456
NEXT_PUBLIC_IS_OFFICIAL_HOST=false
NEXT_PUBLIC_PROD_MIXPANEL_TOKEN=1234567890
NEXT_PUBLIC_STAGING_MIXPANEL_TOKEN=1234567890
```

---

## 5. Impact Analysis cho Airgapped Solution

### Infura Token Impact
- **High Impact**: Cần cho mọi blockchain interaction
- **Airgapped Considerations**:
  - Airgapped device không thể connect đến Infura
  - Cần alternative: local node hoặc custom RPC endpoint
  - Solution: Use `customRpc` parameter trong functions

### WalletConnect Impact
- **Medium Impact**: Chỉ ảnh hưởng wallet connection methods
- **Airgapped Considerations**:
  - WalletConnect cần internet để establish connections
  - Airgapped signing device không thể dùng WalletConnect
  - Solution: Dùng QR code workflow thay vì WalletConnect
  - Private key module (`WALLET_KEYS.PK`) vẫn hoạt động offline

### Recommendations cho Airgapped Flow
1. **Replace WalletConnect với QR Code Signing**
   - Export unsigned transaction → QR code
   - Airgapped device scan → sign → display signature QR
   - Online device scan signature → broadcast

2. **Replace Infura với Local/Custom RPC**
   - Set up local node hoặc dedicated RPC endpoint
   - Pass `customRpc` parameter to `createWeb3ReadOnly()`
   - Example: `createWeb3ReadOnly(chain, 'http://localhost:8545')`

3. **Keep using**: 
   - Ethers.js providers (works với any RPC)
   - JsonRpcProvider (blockchain agnostic)
   - Safe contract interactions (works offline với proper setup)

---

## 6. Code Paths Summary

### Infura Token Code Path
```
.env → NEXT_PUBLIC_INFURA_TOKEN
  ↓
packages/utils/config/constants.ts → INFURA_TOKEN
  ↓
apps/web/hooks/wallets/web3.ts → formatRpcServiceUrl()
  ↓
createWeb3ReadOnly() → JsonRpcProvider
  ↓
Used in:
  - useInitWeb3 (chain switching)
  - Safe creation (deploy, estimate gas)
  - Transaction monitoring
  - OFAC checks
  - User nonce queries
```

### WalletConnect Code Path
```
.env → NEXT_PUBLIC_WC_PROJECT_ID
  ↓
apps/web/config/constants.ts → WC_PROJECT_ID
  ↓
Two separate flows:

Flow 1: User Connects Wallet TO Safe
  hooks/wallets/wallets.ts → walletConnectV2()
  ↓
  @web3-onboard/walletconnect module
  ↓
  QR modal for mobile wallet pairing

Flow 2: dApps Connect TO Safe
  features/walletconnect/services/WalletConnectWallet.ts
  ↓
  @reown/walletkit → WalletKit.init()
  ↓
  Session management, event emitting
  ↓
  Used in:
    - WalletConnect pairing
    - Session proposals/approvals
    - Chain/account change notifications
```

---

## Kết luận

1. **Infura Token** là CRITICAL - không thể thiếu cho production deployment
2. **WalletConnect** là OPTIONAL nhưng recommended cho better UX
3. Cho **airgapped solution**, cần:
   - Custom RPC setup (thay Infura)
   - QR code signing workflow (thay WalletConnect)
   - Maintain offline signing capability

Cả 2 services đều có free tier, nên development/testing không tốn phí.

