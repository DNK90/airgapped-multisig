---
sidebar_position: 5
title: EIP-712 Signing Method (CORRECT)
---

# 🔧 MAJOR CORRECTION - Safe Transaction Signing Method

## ✅ BẠN ĐÚNG - TÔI ĐÃ NHẦM!

### ❌ Cách tôi mô tả (SAI)

```
QR chứa: {
  "safeTxHash": "0xabc...",
  "safe": "0xSafe123...",
  "to": "0xRecipient...",
  "value": "1 ETH",
  ...
}

Airgapped device sign: signature = sign(safeTxHash, privateKey)
```

**Vấn đề:** Airgapped device không hiểu custom Safe format này!

---

### ✅ CÁCH THỰC TẾ SAFE HOẠT ĐỘNG

## 🎯 Safe Transaction Signing - THE CORRECT WAY

### Kiến trúc Safe thật sự

```
Safe Address = Smart Contract Address (0xSafe123...)

Contract có các functions:
- execTransaction() - Execute a transaction
- addOwner() - Add new owner
- removeOwner() - Remove owner
- changeThreshold() - Change threshold
```

### Khi propose transaction

**Không phải:** Create custom Safe transaction object  
**Mà là:** Create **EIP-712 typed signature** hoặc **EIP-191 message signature**

---

## 📝 HAI PHƯƠNG PHÁP SIGNING SAFE HỖ TRỢ

### Method 1: EIP-712 Typed Data Signing (RECOMMENDED)

**EIP-712** = Standard for signing structured data (widely supported by wallets)

#### Step 1: Create EIP-712 Typed Data

```javascript
// Safe domain
const domain = {
  chainId: 1, // Ethereum mainnet
  verifyingContract: '0xSafe123...' // Safe address
}

// Safe transaction types
const types = {
  SafeTx: [
    { name: 'to', type: 'address' },
    { name: 'value', type: 'uint256' },
    { name: 'data', type: 'bytes' },
    { name: 'operation', type: 'uint8' },
    { name: 'safeTxGas', type: 'uint256' },
    { name: 'baseGas', type: 'uint256' },
    { name: 'gasPrice', type: 'uint256' },
    { name: 'gasToken', type: 'address' },
    { name: 'refundReceiver', type: 'address' },
    { name: 'nonce', type: 'uint256' }
  ]
}

// Transaction data
const message = {
  to: '0xRecipient...',
  value: '1000000000000000000', // 1 ETH
  data: '0x',
  operation: 0,
  safeTxGas: 0,
  baseGas: 0,
  gasPrice: 0,
  gasToken: '0x0000000000000000000000000000000000000000',
  refundReceiver: '0x0000000000000000000000000000000000000000',
  nonce: 5
}
```

#### Step 2: QR Code Contains EIP-712 Data

```javascript
const qrData = {
  // EIP-712 standard fields
  types: types,
  domain: domain,
  primaryType: 'SafeTx',
  message: message
}

// Generate QR
const qr = QRCode.toDataURL(JSON.stringify(qrData))
```

#### Step 3: Airgapped Device Signs (EIP-712)

**Keystone, Ledger, AirGap - TẤT CẢ đều hiểu EIP-712!**

```javascript
// On airgapped device (standard wallet code)
const signature = await wallet.signTypedData(
  domain,
  types,
  message
)

// signature = 0x1a2b3c4d...
```

**Không cần custom code!** EIP-712 là standard!

---

### Method 2: EIP-191 Message Signing (Alternative)

#### Step 1: Hash Safe Transaction

```solidity
// Safe contract computes hash
function getTransactionHash(
    address to,
    uint256 value,
    bytes memory data,
    Enum.Operation operation,
    uint256 safeTxGas,
    uint256 baseGas,
    uint256 gasPrice,
    address gasToken,
    address refundReceiver,
    uint256 _nonce
) public view returns (bytes32) {
    return keccak256(
        abi.encode(
            SAFE_TX_TYPEHASH,
            to, value, keccak256(data), operation,
            safeTxGas, baseGas, gasPrice, gasToken,
            refundReceiver, _nonce
        )
    );
}
```

#### Step 2: Create EIP-191 Message

```javascript
// Prefix for EIP-191
const prefix = '\x19Ethereum Signed Message:\n32'
const safeTxHash = getSafeTransactionHash(txData)
const messageHash = keccak256(prefix + safeTxHash)
```

#### Step 3: Sign Message

```javascript
// Standard message signing (all wallets support)
const signature = await wallet.signMessage(messageHash)
```

---

## 🔄 CORRECTED COMPLETE FLOW

### Phase 1: Create Transaction (Owner A)

```javascript
// 1. Owner A creates transaction in Safe UI
const tx = {
  to: '0xRecipient...',
  value: '1000000000000000000', // 1 ETH
  data: '0x',
  operation: 0,
  safeTxGas: 0,
  baseGas: 0,
  gasPrice: 0,
  gasToken: '0x0000000000000000000000000000000000000000',
  refundReceiver: '0x0000000000000000000000000000000000000000',
  nonce: 5
}

// 2. UI creates EIP-712 typed data
const eip712Data = {
  types: {
    SafeTx: [
      { name: 'to', type: 'address' },
      { name: 'value', type: 'uint256' },
      { name: 'data', type: 'bytes' },
      // ... all fields
    ]
  },
  domain: {
    chainId: 1,
    verifyingContract: safeAddress
  },
  primaryType: 'SafeTx',
  message: tx
}

// 3. Generate QR code
const qrData = JSON.stringify(eip712Data)
displayQR(qrData)
```

### Phase 2: Sign on Airgapped Device (Owner A)

```javascript
// Airgapped device (Keystone/Ledger/AirGap)
// UNDERSTANDS EIP-712 natively!

// 1. Scan QR, parse EIP-712 data
const { types, domain, message } = parseQR(qrData)

// 2. Display human-readable info
console.log(`
  Signing Safe Transaction
  
  Chain: Ethereum (ID: ${domain.chainId})
  Safe: ${domain.verifyingContract}
  
  To: ${message.to}
  Value: ${message.value / 1e18} ETH
  Data: ${message.data}
  Nonce: ${message.nonce}
`)

// 3. Sign using EIP-712 (STANDARD!)
const signature = wallet._signTypedData(
  domain,
  types,
  message
)

// 4. Generate signature QR
const sigQR = {
  signature: signature,
  signer: wallet.address
}
displayQR(JSON.stringify(sigQR))
```

### Phase 3: Submit Signature (Owner A - Online)

```javascript
// 1. Scan signature QR
const { signature, signer } = parseQR(signatureQR)

// 2. Submit to Transaction Service
await fetch('/api/v1/multisig-transactions/.../confirmations/', {
  method: 'POST',
  body: JSON.stringify({
    signature: signature
  })
})
```

### Phase 4: Execute (After threshold met)

```javascript
// 1. Get all signatures
const response = await fetch(
  '/api/v1/multisig-transactions/...'
)
const { confirmations } = await response.json()

const signatures = confirmations
  .map(c => c.signature)
  .join('') // Concatenate signatures

// 2. Call Safe contract
const safeTx = await safe.execTransaction(
  to,
  value,
  data,
  operation,
  safeTxGas,
  baseGas,
  gasPrice,
  gasToken,
  refundReceiver,
  signatures // All owner signatures
)

// 3. Executor signs this transaction (pays gas)
const receipt = await safeTx.wait()

// Done! Transaction executed on-chain
```

---

## 🎯 CORRECTED QR CODE FORMAT

### QR Code #1: Transaction Data (for signing)

```json
{
  "types": {
    "EIP712Domain": [
      { "name": "chainId", "type": "uint256" },
      { "name": "verifyingContract", "type": "address" }
    ],
    "SafeTx": [
      { "name": "to", "type": "address" },
      { "name": "value", "type": "uint256" },
      { "name": "data", "type": "bytes" },
      { "name": "operation", "type": "uint8" },
      { "name": "safeTxGas", "type": "uint256" },
      { "name": "baseGas", "type": "uint256" },
      { "name": "gasPrice", "type": "uint256" },
      { "name": "gasToken", "type": "address" },
      { "name": "refundReceiver", "type": "address" },
      { "name": "nonce", "type": "uint256" }
    ]
  },
  "domain": {
    "chainId": 1,
    "verifyingContract": "0xSafeAddress..."
  },
  "primaryType": "SafeTx",
  "message": {
    "to": "0xRecipient...",
    "value": "1000000000000000000",
    "data": "0x",
    "operation": 0,
    "safeTxGas": "0",
    "baseGas": "0",
    "gasPrice": "0",
    "gasToken": "0x0000000000000000000000000000000000000000",
    "refundReceiver": "0x0000000000000000000000000000000000000000",
    "nonce": 5
  }
}
```

**Airgapped devices hiểu format này vì EIP-712 là STANDARD!**

### QR Code #2: Signature (from airgapped)

```json
{
  "signature": "0x1a2b3c4d5e6f...",
  "signer": "0xOwnerAddress..."
}
```

---

## 🔧 UI MODIFICATIONS (CORRECTED)

### Modification 1: Generate EIP-712 QR

```typescript
import { _TypedDataEncoder } from '@ethersproject/hash'

function exportTransactionQR(safeTx: SafeTransaction) {
  // Create EIP-712 typed data
  const eip712Data = {
    types: {
      SafeTx: [
        { name: 'to', type: 'address' },
        { name: 'value', type: 'uint256' },
        { name: 'data', type: 'bytes' },
        { name: 'operation', type: 'uint8' },
        { name: 'safeTxGas', type: 'uint256' },
        { name: 'baseGas', type: 'uint256' },
        { name: 'gasPrice', type: 'uint256' },
        { name: 'gasToken', type: 'address' },
        { name: 'refundReceiver', type: 'address' },
        { name: 'nonce', type: 'uint256' }
      ]
    },
    domain: {
      chainId: safeTx.chainId,
      verifyingContract: safeTx.safe
    },
    primaryType: 'SafeTx',
    message: {
      to: safeTx.to,
      value: safeTx.value,
      data: safeTx.data,
      operation: safeTx.operation,
      safeTxGas: safeTx.safeTxGas,
      baseGas: safeTx.baseGas,
      gasPrice: safeTx.gasPrice,
      gasToken: safeTx.gasToken,
      refundReceiver: safeTx.refundReceiver,
      nonce: safeTx.nonce
    }
  }
  
  // Generate QR
  const qrData = JSON.stringify(eip712Data)
  const qrImage = await QRCode.toDataURL(qrData)
  
  return qrImage
}
```

---

## 📚 REAL-WORLD EXAMPLES

### Example 1: Keystone Wallet

**Keystone ALREADY supports EIP-712 Safe signing!**

```
1. Safe UI generates EIP-712 QR
2. User scans with Keystone camera
3. Keystone displays:
   ━━━━━━━━━━━━━━━━━━━━━━━━━
   Sign Typed Data (EIP-712)
   
   Chain: Ethereum
   Contract: 0xSafe...
   
   To: 0xRecipient...
   Value: 1.0 ETH
   ━━━━━━━━━━━━━━━━━━━━━━━━━
4. User confirms
5. Keystone signs and shows signature QR
6. User scans signature QR with phone
7. Phone submits to Transaction Service
```

**NO custom code needed on Keystone!**

### Example 2: Ledger

```javascript
// Ledger already has EIP-712 support
import Eth from '@ledgerhq/hw-app-eth'

const eth = new Eth(transport)

// Sign EIP-712 data
const signature = await eth.signEIP712HashedMessage(
  "44'/60'/0'/0/0", // derivation path
  domainSeparatorHex,
  hashStructMessageHex
)
```

### Example 3: MetaMask (for comparison)

```javascript
// MetaMask also supports EIP-712
const signature = await ethereum.request({
  method: 'eth_signTypedData_v4',
  params: [address, JSON.stringify(eip712Data)]
})
```

---

## ✅ WHY EIP-712 WORKS

### Standard Benefits

1. **Widely supported** - All major wallets understand it
2. **Human readable** - Wallets can display structured data
3. **Type safe** - Schema validation
4. **Secure** - Domain separation prevents replay attacks

### Safe uses EIP-712

```solidity
// Safe contract
bytes32 public constant DOMAIN_SEPARATOR_TYPEHASH = 
    keccak256("EIP712Domain(uint256 chainId,address verifyingContract)");

bytes32 public constant SAFE_TX_TYPEHASH = keccak256(
    "SafeTx(address to,uint256 value,bytes data,uint8 operation,"
    "uint256 safeTxGas,uint256 baseGas,uint256 gasPrice,"
    "address gasToken,address refundReceiver,uint256 nonce)"
);

function encodeTransactionData(...) public view returns (bytes memory) {
    bytes32 safeTxHash = keccak256(
        abi.encode(SAFE_TX_TYPEHASH, to, value, ...)
    );
    return abi.encodePacked(
        bytes1(0x19), bytes1(0x01),
        domainSeparator(),
        safeTxHash
    );
}
```

**Safe ALREADY uses EIP-712!**

---

## 🎯 FINAL CORRECTED FLOW

```
┌──────────────────────────────────────────┐
│ OWNER A - ONLINE DEVICE                  │
├──────────────────────────────────────────┤
│ 1. Create transaction in Safe UI         │
│                                          │
│ 2. UI generates EIP-712 typed data       │
│    - domain: {chainId, verifyingContract}│
│    - types: {SafeTx: [...]}              │
│    - message: {to, value, data...}       │
│                                          │
│ 3. Display EIP-712 QR ██████             │
│                       ██████             │
└──────────┬───────────────────────────────┘
           │
           │ Scan EIP-712 QR
           ▼
┌──────────────────────────────────────────┐
│ OWNER A - AIRGAPPED DEVICE               │
│ (Keystone/Ledger/AirGap/etc)             │
├──────────────────────────────────────────┤
│ 4. Parse EIP-712 data (STANDARD!)        │
│                                          │
│ 5. Display human-readable:               │
│    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│    EIP-712 Signature Request             │
│                                          │
│    Chain: Ethereum (1)                   │
│    Safe: 0xSafe123...                    │
│                                          │
│    To: 0xRecipient...                    │
│    Value: 1.0 ETH                        │
│    Nonce: 5                              │
│    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│                                          │
│ 6. User confirms                         │
│                                          │
│ 7. Sign using _signTypedData()           │
│    (STANDARD EIP-712 method)             │
│                                          │
│ 8. Display signature QR ██████           │
│                         ██████           │
└──────────┬───────────────────────────────┘
           │
           │ Scan signature QR
           ▼
┌──────────────────────────────────────────┐
│ OWNER A - ONLINE DEVICE                  │
├──────────────────────────────────────────┤
│ 9. Parse signature                       │
│                                          │
│ 10. Submit to Transaction Service        │
│     POST /confirmations/                 │
│                                          │
│ Status: 1 of 3 signatures                │
└──────────────────────────────────────────┘
           │
           │ Repeat for Owner B
           ▼
┌──────────────────────────────────────────┐
│ OWNER B - Same Process                   │
│ - Scans SAME EIP-712 QR                  │
│ - Signs on own airgapped device          │
│ - Submits own signature                  │
│                                          │
│ Status: 2 of 3 signatures ✓              │
└──────────┬───────────────────────────────┘
           │
           │ Execute
           ▼
┌──────────────────────────────────────────┐
│ EXECUTOR - ONLINE DEVICE                 │
├──────────────────────────────────────────┤
│ 11. Fetch all signatures                 │
│                                          │
│ 12. Call Safe.execTransaction()          │
│     with combined signatures             │
│                                          │
│ 13. Safe contract verifies EIP-712 sigs  │
│                                          │
│ 14. Executes: 1 ETH → Recipient          │
│                                          │
│ ✅ DONE!                                 │
└──────────────────────────────────────────┘
```

---

## 🎓 KEY TAKEAWAYS

### ❌ What I Said (WRONG)

- Custom Safe transaction format
- Airgapped devices need custom code
- Sign arbitrary `safeTxHash`

### ✅ What's Actually True (CORRECT)

- **EIP-712 typed data** (STANDARD!)
- **All wallets already support** EIP-712
- **No custom code** needed on devices
- Safe **already uses** EIP-712

### Why EIP-712

1. ✅ **Standard** - All wallets understand
2. ✅ **Human readable** - Users see what they sign
3. ✅ **Secure** - Domain separation
4. ✅ **Works today** - No custom development

---

## 📝 CORRECTED UI CODE

```typescript
// Generate EIP-712 QR for Safe transaction
export function generateSafeTransactionQR(
  safe: string,
  chainId: number,
  tx: SafeTransaction
) {
  const eip712Data = {
    types: {
      SafeTx: [
        { name: 'to', type: 'address' },
        { name: 'value', type: 'uint256' },
        { name: 'data', type: 'bytes' },
        { name: 'operation', type: 'uint8' },
        { name: 'safeTxGas', type: 'uint256' },
        { name: 'baseGas', type: 'uint256' },
        { name: 'gasPrice', type: 'uint256' },
        { name: 'gasToken', type: 'address' },
        { name: 'refundReceiver', type: 'address' },
        { name: 'nonce', type: 'uint256' }
      ]
    },
    domain: {
      chainId,
      verifyingContract: safe
    },
    primaryType: 'SafeTx',
    message: {
      to: tx.to,
      value: tx.value.toString(),
      data: tx.data,
      operation: tx.operation,
      safeTxGas: tx.safeTxGas.toString(),
      baseGas: tx.baseGas.toString(),
      gasPrice: tx.gasPrice.toString(),
      gasToken: tx.gasToken,
      refundReceiver: tx.refundReceiver,
      nonce: tx.nonce
    }
  }
  
  return QRCode.toDataURL(JSON.stringify(eip712Data))
}
```

---

**🎉 CẢM ƠN BẠN ĐÃ CORRECT! EIP-712 là key, không cần custom code!**

