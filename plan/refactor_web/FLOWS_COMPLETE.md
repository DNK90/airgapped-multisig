# Airgapped Signing Workflows - Complete Flow Documentation

**Version:** 1.0  
**Date:** January 2, 2026  
**Project:** Safe Wallet Web - Airgapped Signing Support

---

## ⚠️ AI PROCESSING NOTES

**Instructions for AI:**
1. ✅ This is workflow documentation - no task tracking here
2. ✅ Update examples as implementation evolves
3. ❌ DO NOT create separate flow files
4. ✅ Keep all user flows in this single file

---

## 📋 Table of Contents

1. [Flow Overview](#flow-overview)
2. [Flow 0: Manual Transaction Builder (NEW)](#flow-0-manual-transaction-builder-new)
3. [Flow 1: Single Owner Sign & Execute](#flow-1-single-owner-sign--execute)
4. [Flow 2: Multi-Signature Collection (2 of 3)](#flow-2-multi-signature-collection-2-of-3)
5. [Flow 3: Hybrid Signing (Online + Offline)](#flow-3-hybrid-signing-online--offline)
6. [Flow 4: Large Transaction (Animated QR)](#flow-4-large-transaction-animated-qr)
7. [Flow 5: Contract Interaction with ABI (NEW)](#flow-5-contract-interaction-with-abi-new)
8. [Flow 6: Error Recovery](#flow-6-error-recovery)
9. [Flow 7: Signature Verification](#flow-7-signature-verification)
10. [Technical Sequence Diagrams](#technical-sequence-diagrams)

---

## Flow Overview

### Core Concept
Safe multisig transactions require M-of-N signatures. With airgapped signing:
- **Online Device**: Safe Wallet Web UI (has internet, NO private keys)
- **Offline Device**: Hardware wallet (NO internet, HAS private keys)
- **Communication**: QR codes (one-way data transfer)

### Key Principles
1. ✅ Private keys NEVER leave airgapped device
2. ✅ All data transferred via QR codes is human-readable (EIP-712)
3. ✅ Backend API unchanged - signatures submitted same way
4. ✅ Threshold rules enforced by Safe contract

---

## Flow 0: Manual Transaction Builder (NEW)

**Scenario:** User wants to create a custom transaction manually  
**Options:** 
1. Simple ETH transfer
2. Contract interaction with ABI

### Use Case 1: Manual ETH Transfer

**Goal:** User manually creates "Send 2.5 ETH to friend" without using preset UI flow

#### Step-by-Step

**Step 1: Open Transaction Builder**
```
User Action: Safe Wallet → "Advanced" → "Manual Transaction"

Safe Wallet UI displays:
┌─────────────────────────────────────┐
│ Create Transaction                  │
├─────────────────────────────────────┤
│ Mode: ○ Simple Transfer            │
│       ● Contract Interaction        │
│                                     │
│ ┌─────────────────────────────┐   │
│ │ Recipient Address           │   │
│ │ 0x________________          │   │
│ └─────────────────────────────┘   │
│                                     │
│ ┌─────────────────────────────┐   │
│ │ Amount (ETH)                │   │
│ │ 0.0                         │   │
│ └─────────────────────────────┘   │
│                                     │
│ [Create Transfer Transaction]       │
└─────────────────────────────────────┘
```

**Step 2: User inputs transaction details**
```
User Action: 
├─ Enters recipient: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb"
└─ Enters amount: "2.5"

UI Validation:
├─ ✓ Address is valid checksum address
├─ ✓ Amount > 0
└─ ✓ Safe has sufficient balance
```

**Step 3: Generate transaction**
```
Safe Wallet UI:
├─ Converts amount: 2.5 ETH → "2500000000000000000" wei
├─ Builds transaction:
│  {
│    to: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
│    value: "2500000000000000000",
│    data: "0x",
│    operation: 0
│  }
├─ Fetches Safe nonce from backend
├─ Creates full Safe transaction with nonce
└─ Shows preview
```

**Step 4: Preview & Generate QR**
```
┌─────────────────────────────────────┐
│ Transaction Preview                 │
├─────────────────────────────────────┤
│ Type: ETH Transfer                  │
│ To: 0x742d...0bEb                   │
│ Amount: 2.5 ETH                     │
│ Data: 0x (none)                     │
│ Nonce: 7                            │
│                                     │
│ [Back] [Generate QR Code]           │
└─────────────────────────────────────┘
```

User clicks "Generate QR Code" → **Continues to Flow 1 Phase 2** (QR generation)

---

### Use Case 2: Contract Interaction with ABI

**Goal:** User wants to call `transfer(address,uint256)` on an ERC-20 token

#### Step-by-Step

**Step 1: Select Contract Interaction Mode**
```
User Action: Selects "Contract Interaction" tab

Safe Wallet UI displays:
┌─────────────────────────────────────┐
│ Create Transaction                  │
├─────────────────────────────────────┤
│ Mode: ● Contract Interaction        │
│                                     │
│ ┌─────────────────────────────┐   │
│ │ Contract Address            │   │
│ │ 0x________________          │   │
│ └─────────────────────────────┘   │
│                                     │
│ ┌─────────────────────────────┐   │
│ │ Contract ABI                │   │
│ │ Paste JSON here...          │   │
│ │                             │   │
│ │                             │   │
│ └─────────────────────────────┘   │
└─────────────────────────────────────┘
```

**Step 2: Input contract details**
```
User Action:
├─ Enters contract address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48" (USDC)
└─ Pastes ABI:
   [
     {
       "type": "function",
       "name": "transfer",
       "inputs": [
         {"name": "recipient", "type": "address"},
         {"name": "amount", "type": "uint256"}
       ],
       "outputs": [{"name": "", "type": "bool"}]
     },
     {
       "type": "function",
       "name": "approve",
       "inputs": [
         {"name": "spender", "type": "address"},
         {"name": "amount", "type": "uint256"}
       ]
     }
   ]
```

**Step 3: UI parses ABI and shows function selector**
```
Safe Wallet UI:
├─ Parses ABI using ethers.Interface
├─ Extracts function names: ["transfer", "approve"]
└─ Displays:

┌─────────────────────────────────────┐
│ Contract: 0xA0b8...eB48 (USDC)     │
├─────────────────────────────────────┤
│ ┌─────────────────────────────┐   │
│ │ Function ▼                  │   │
│ │ transfer                    │   │
│ └─────────────────────────────┘   │
│                                     │
│ Function Parameters:                │
│ ┌─────────────────────────────┐   │
│ │ recipient (address)         │   │
│ │ 0x________________          │   │
│ └─────────────────────────────┘   │
│                                     │
│ ┌─────────────────────────────┐   │
│ │ amount (uint256)            │   │
│ │ 0                           │   │
│ └─────────────────────────────┘   │
│                                     │
│ [Create Contract Call]              │
└─────────────────────────────────────┘
```

**Step 4: User fills in parameters**
```
User Action:
├─ recipient: "0x1234567890123456789012345678901234567890"
└─ amount: "1000000" (1 USDC, 6 decimals)
```

**Step 5: Encode function call**
```
Safe Wallet UI:
├─ Uses ethers.Interface to encode:
│  const iface = new ethers.Interface(abi)
│  const data = iface.encodeFunctionData('transfer', [
│    '0x1234567890123456789012345678901234567890',
│    '1000000'
│  ])
│  → "0xa9059cbb0000000000000000000000001234567890123456789012345678901234567890000000000000000000000000000000000000000000000000000000000000f4240"
│
├─ Builds transaction:
│  {
│    to: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
│    value: "0",
│    data: "0xa9059cbb...",
│    operation: 0
│  }
│
└─ Shows preview with decoded call
```

**Step 6: Preview decoded function call**
```
┌─────────────────────────────────────┐
│ Transaction Preview                 │
├─────────────────────────────────────┤
│ Type: Contract Interaction          │
│ Contract: USDC Token                │
│ Address: 0xA0b8...eB48              │
│                                     │
│ Function: transfer                  │
│ Parameters:                         │
│  • recipient: 0x1234...7890         │
│  • amount: 1000000 (1 USDC)         │
│                                     │
│ Encoded Data:                       │
│ 0xa9059cbb0000000000000000000000001│
│ 234567890123456789012345678901234567│
│ 890000000000000000000000000000000000│
│ 000000000000000000000000000f4240    │
│                                     │
│ Nonce: 8                            │
│                                     │
│ [Back] [Generate QR Code]           │
└─────────────────────────────────────┘
```

User clicks "Generate QR Code" → **Continues to Flow 1 Phase 2** (QR generation)

---

### Benefits of Manual Transaction Builder

1. **Flexibility**: Create any transaction type, not limited to UI presets
2. **Contract Interactions**: Call any smart contract function
3. **Advanced Users**: Power users can construct complex transactions
4. **Testing**: Developers can test airgapped signing with custom transactions
5. **Emergency Recovery**: Can call recovery functions manually

---

## Flow 1: Single Owner Sign & Execute

**Scenario:** Safe with 1 owner (threshold: 1 of 1)  
**Goal:** Send 1 ETH from Safe to recipient

### Step-by-Step

#### Phase 1: Create Transaction (Online Device)
```
User Action: Opens Safe Wallet → "New Transaction" → Send 1 ETH

Safe Wallet UI:
├─ Validates Safe balance (>= 1 ETH)
├─ Gets current Safe nonce from backend
├─ Builds transaction object:
│  {
│    to: "0xRecipient...",
│    value: "1000000000000000000", // 1 ETH in wei
│    data: "0x",
│    operation: 0,
│    nonce: 5
│  }
└─ Displays transaction review screen
```

**UI Display:**
```
┌─────────────────────────────────────┐
│ Review Transaction                  │
├─────────────────────────────────────┤
│ Send: 1 ETH                         │
│ To: 0x1234...5678                   │
│ Network: Ethereum Mainnet           │
│ Safe: 0xSafe...                     │
│                                     │
│ [Sign with Wallet] [Sign with QR]  │
└─────────────────────────────────────┘
```

#### Phase 2: Generate QR Code (Online Device)
```
User Action: Clicks "Sign with QR Code"

Safe Wallet UI:
├─ Converts transaction to EIP-712 format:
│  {
│    types: { SafeTx: [...] },
│    domain: { chainId: 1, verifyingContract: "0xSafe..." },
│    message: { to, value, data, ... }
│  }
├─ Creates QR payload:
│  {
│    version: "1.0.0",
│    network: 1,
│    safe: "0xSafe...",
│    transaction: <EIP-712 data>
│  }
├─ Encodes to QR code
└─ Displays QR modal
```

**UI Display:**
```
┌─────────────────────────────────────┐
│ Scan to Sign Transaction            │
├─────────────────────────────────────┤
│                                     │
│      ┌───────────────┐              │
│      │   QR CODE     │              │
│      │   ███████     │              │
│      │   █     █     │              │
│      │   ███████     │              │
│      └───────────────┘              │
│                                     │
│ Network: Ethereum (1)               │
│ Safe: 0xSafe...                     │
│                                     │
│ Scan with your airgapped device    │
│ [Download QR] [Print]               │
└─────────────────────────────────────┘
```

#### Phase 3: Sign on Airgapped Device
```
User Action: Opens Keystone → "Scan QR"

Keystone Device:
├─ Scans QR code
├─ Parses EIP-712 data
├─ Displays human-readable transaction:
│  ┌──────────────────────┐
│  │ Sign Transaction?    │
│  ├──────────────────────┤
│  │ Network: Ethereum    │
│  │ From: Safe           │
│  │ To: 0x1234...5678    │
│  │ Amount: 1 ETH        │
│  │                      │
│  │ [Reject] [Approve]   │
│  └──────────────────────┘
├─ User approves
├─ Signs with private key
├─ Generates signature:
│  signature = sign_eip712(eip712_data, private_key)
│  → "0x1234abcd..." (130 chars)
├─ Encodes signature to QR
└─ Displays signature QR
```

**Keystone Display:**
```
┌──────────────────────┐
│ Signature QR Code    │
├──────────────────────┤
│   ┌──────────┐       │
│   │ QR CODE  │       │
│   │ ████████ │       │
│   │ █      █ │       │
│   │ ████████ │       │
│   └──────────┘       │
│                      │
│ Scan with Safe App   │
└──────────────────────┘
```

#### Phase 4: Import Signature (Online Device)
```
User Action: Clicks "Scan Signature QR" in Safe Wallet

Safe Wallet UI:
├─ Opens camera scanner
├─ User scans signature QR from Keystone
├─ Parses signature:
│  {
│    r: "0x...",
│    s: "0x...",
│    v: 27,
│    signer: "0xOwner..."
│  }
├─ Verifies signature:
│  ✓ Signature matches transaction hash
│  ✓ Signer is Safe owner
│  ✓ Signer hasn't already signed
└─ Stores signature temporarily
```

**UI Display:**
```
┌─────────────────────────────────────┐
│ Signature Imported ✓                │
├─────────────────────────────────────┤
│ Signer: 0xOwner...                  │
│ Signature: 0x1234...                │
│                                     │
│ Threshold: 1 of 1 ✓                 │
│                                     │
│ [Submit Signature]                  │
└─────────────────────────────────────┘
```

#### Phase 5: Submit Signature (Online Device)
```
User Action: Clicks "Submit Signature"

Safe Wallet UI:
├─ Calls backend API:
│  POST /api/v1/multisig-transactions/{safeTxHash}/confirmations/
│  {
│    signature: "0x1234abcd..."
│  }
├─ Backend validates and stores signature
└─ Backend marks transaction as executable (threshold met)
```

**Backend Processing:**
```
Safe Transaction Service:
├─ Receives signature
├─ Validates:
│  ✓ Signature format correct
│  ✓ Signature matches safeTxHash
│  ✓ Signer is Safe owner
│  ✓ No duplicate signature
├─ Stores in database
├─ Checks threshold: 1 signature >= 1 required ✓
├─ Updates transaction status: "AWAITING_EXECUTION"
└─ Returns success
```

#### Phase 6: Execute Transaction (Online Device)
```
User Action: Clicks "Execute Transaction"

Safe Wallet UI:
├─ Connects online wallet (for gas payment)
├─ Calls Safe contract:
│  execTransaction(
│    to: "0xRecipient...",
│    value: 1 ETH,
│    data: "0x",
│    signatures: "0x1234abcd..." // concatenated
│  )
├─ Safe contract validates:
│  ✓ Signature valid
│  ✓ Signer is owner
│  ✓ Threshold met (1 >= 1)
├─ Executes internal transaction
└─ Transfers 1 ETH to recipient
```

**Success!** 🎉

---

## Flow 2: Multi-Signature Collection (2 of 3)

**Scenario:** Safe with 3 owners (Alice, Bob, Carol), threshold: 2 of 3  
**Goal:** Send 10 ETH from Safe to charity

### Timeline

#### Day 1 - Alice Creates & Signs

**Step 1: Alice creates transaction**
```
Alice (Online):
├─ Opens Safe Wallet
├─ Creates "Send 10 ETH to charity"
├─ Reviews transaction
└─ Clicks "Sign with QR"
```

**Step 2: Alice signs with Keystone**
```
Alice (Offline):
├─ Scans QR with Keystone
├─ Reviews: "Send 10 ETH to 0xCharity..."
├─ Approves and signs
└─ Scans signature back to Safe Wallet
```

**Step 3: Alice submits first signature**
```
Alice (Online):
├─ Scans signature QR
├─ Submits to backend
└─ Transaction status: "1 of 2 signatures" ⏳
```

**Backend State:**
```
Transaction: 0xabcd1234...
├─ Signatures: ["0xAliceSignature..."]
├─ Threshold: 2
├─ Status: AWAITING_CONFIRMATIONS
└─ Can execute: false (need 1 more)
```

**UI for Alice:**
```
┌─────────────────────────────────────┐
│ Transaction Submitted ✓             │
├─────────────────────────────────────┤
│ Your signature submitted            │
│                                     │
│ Awaiting additional signatures:     │
│ ✅ Alice (You)                      │
│ ⏳ Bob                              │
│ ⏳ Carol                            │
│                                     │
│ Status: 1 of 2 required             │
└─────────────────────────────────────┘
```

---

#### Day 2 - Bob Adds His Signature

**Step 1: Bob opens Safe Wallet**
```
Bob (Online):
├─ Opens Safe Wallet
├─ Sees pending transaction:
│  ┌─────────────────────────────┐
│  │ Pending Transaction         │
│  ├─────────────────────────────┤
│  │ Send 10 ETH to charity      │
│  │ Created by: Alice           │
│  │ Signatures: 1 of 2          │
│  │ [Review] [Sign with QR]     │
│  └─────────────────────────────┘
└─ Clicks "Sign with QR"
```

**Step 2: Safe generates SAME transaction QR**
```
Safe Wallet UI:
├─ Retrieves transaction from backend
├─ Recreates EXACT same EIP-712 data
│  (same nonce, same hash)
├─ Generates QR code
└─ Displays for Bob to scan
```

**Important:** The QR code contains the SAME transaction data Alice signed, ensuring Bob signs the same thing.

**Step 3: Bob signs with his Ledger**
```
Bob (Offline):
├─ Scans QR with Ledger (with QR add-on)
├─ Reviews: "Send 10 ETH to 0xCharity..."
├─ Approves and signs
└─ Ledger displays signature QR
```

**Step 4: Bob submits second signature**
```
Bob (Online):
├─ Scans signature QR
├─ Submits to backend
└─ Transaction status: "2 of 2 signatures" ✅
```

**Backend State:**
```
Transaction: 0xabcd1234...
├─ Signatures: [
│    "0xAliceSignature...",
│    "0xBobSignature..."
│  ]
├─ Threshold: 2
├─ Status: AWAITING_EXECUTION ✓
└─ Can execute: true
```

**UI for Bob:**
```
┌─────────────────────────────────────┐
│ Threshold Reached! ✓                │
├─────────────────────────────────────┤
│ Transaction ready to execute        │
│                                     │
│ Signatures collected:               │
│ ✅ Alice                            │
│ ✅ Bob (You)                        │
│ ⏸️  Carol (not required)            │
│                                     │
│ Status: 2 of 2 ✓                    │
│ [Execute Transaction]               │
└─────────────────────────────────────┘
```

---

#### Day 2 (later) - Anyone Executes

**Step 1: Alice (or Bob, or even Carol) executes**
```
Alice (Online):
├─ Opens Safe Wallet
├─ Sees "Ready to Execute" badge
├─ Connects MetaMask (for gas payment)
└─ Clicks "Execute Transaction"
```

**Step 2: On-chain execution**
```
Safe Contract:
├─ Receives execTransaction call
├─ Validates signatures:
│  ✓ signature[0] = Alice's (valid owner)
│  ✓ signature[1] = Bob's (valid owner)
│  ✓ Both signatures valid for safeTxHash
│  ✓ 2 signatures >= 2 threshold
├─ Executes: transfer 10 ETH to charity
└─ Emits ExecutionSuccess event
```

**Success!** Transaction executed ✅

---

## Flow 3: Hybrid Signing (Online + Offline)

**Scenario:** Safe with 4 owners, threshold: 2 of 4  
- Alice: MetaMask (online wallet)
- Bob: Keystone (airgapped)
- Carol: WalletConnect (online)
- Dave: Ledger via Ledger Live (online)

**Goal:** Send 5 ETH, need any 2 signatures

### Example Execution

**Alice creates & signs with MetaMask (online)**
```
Alice:
├─ Creates transaction
├─ Clicks "Sign with Wallet"
├─ MetaMask popup appears
├─ Signs with MetaMask
└─ Signature automatically submitted (1 of 2)
```

**Bob signs with Keystone (offline via QR)**
```
Bob:
├─ Opens same transaction
├─ Clicks "Sign with QR"
├─ Scans QR with Keystone
├─ Signs offline
├─ Scans signature back
└─ Submits signature (2 of 2) ✓
```

**Transaction ready! Alice or Bob executes.**

### Key Point
- **Hybrid works seamlessly**: Backend doesn't care WHERE signature came from
- All signatures are standard EIP-712 Ethereum signatures
- Online wallets submit directly, offline wallets via QR

---

## Flow 4: Large Transaction (Animated QR)

**Scenario:** Contract interaction with large calldata (> 3KB)  
**Method:** Animated QR (UR encoding)

### Step-by-Step

**Step 1: User creates large transaction**
```
User:
├─ Interacts with complex contract
├─ Calldata size: 5KB (too large for single QR)
└─ Reviews transaction
```

**Step 2: Safe Wallet detects size**
```
Safe Wallet UI:
├─ Checks payload size: 5KB
├─ needsAnimatedQR(payload) → true
├─ Uses UR encoding service:
│  UREncodingService.encodeTransaction(payload)
│  → 25 fragments @ 200 bytes each
└─ Displays animated QR
```

**UI Display:**
```
┌─────────────────────────────────────┐
│ Scan Animated QR Code               │
├─────────────────────────────────────┤
│                                     │
│      ┌───────────────┐              │
│      │   QR FRAME    │              │
│      │   ███████     │ ← Animating  │
│      │   █     █     │              │
│      │   ███████     │              │
│      └───────────────┘              │
│                                     │
│ Progress: Frame 5 of 25             │
│ ████████░░░░░░░░░░░░░ 20%          │
│                                     │
│ Keep scanning until complete        │
│ [⏸ Pause] [⏩ Next] [⏪ Prev]       │
└─────────────────────────────────────┘
```

**Step 3: Keystone collects fragments**
```
Keystone Device:
├─ User taps "Scan QR"
├─ Camera active
├─ Detects UR fragment 1/25
├─ Stores fragment
├─ Detects UR fragment 2/25
├─ ...continues...
├─ Progress: 25/25 ✓
├─ Reconstructs full transaction
├─ Displays for review
└─ User signs
```

**Keystone Progress Display:**
```
┌──────────────────────┐
│ Collecting QR Parts  │
├──────────────────────┤
│ Progress: 18 / 25    │
│ ████████████░░░░     │
│                      │
│ Keep scanning...     │
└──────────────────────┘
```

**Step 4: Signature returned (also as animated QR if needed)**
```
Keystone → Safe Wallet:
├─ Signature may also be large
├─ If signature + metadata > 3KB:
│  → Keystone displays animated signature QR
│  → Safe Wallet scans all frames
└─ Else: single QR signature
```

**Success:** Large transaction signed via animated QR!

---

## Flow 5: Contract Interaction with ABI (NEW)

**Scenario:** User wants to interact with Uniswap V3 Router to swap tokens  
**Complexity:** Contract has complex ABI with multiple overloaded functions

### Real-World Example: Uniswap Token Swap

**Goal:** Swap 100 USDC for ETH using Uniswap V3

#### Step 1: User obtains Uniswap Router ABI

```
User Action:
├─ Goes to Etherscan: etherscan.io/address/0xE592427A0AEce92De3Edee1F18E0157C05861564
├─ Copies Contract ABI
└─ Opens Safe Wallet → Manual Transaction → Contract Interaction
```

**Step 2: Paste ABI and select function**

```
Safe Wallet UI parses Uniswap V3 Router ABI (simplified):
[
  {
    "type": "function",
    "name": "exactInputSingle",
    "inputs": [
      {
        "name": "params",
        "type": "tuple",
        "components": [
          {"name": "tokenIn", "type": "address"},
          {"name": "tokenOut", "type": "address"},
          {"name": "fee", "type": "uint24"},
          {"name": "recipient", "type": "address"},
          {"name": "deadline", "type": "uint256"},
          {"name": "amountIn", "type": "uint256"},
          {"name": "amountOutMinimum", "type": "uint256"},
          {"name": "sqrtPriceLimitX96", "type": "uint160"}
        ]
      }
    ]
  }
]

UI displays function selector:
┌─────────────────────────────────────┐
│ Uniswap V3 Router                   │
│ 0xE592...1564                       │
├─────────────────────────────────────┤
│ Function: exactInputSingle          │
│                                     │
│ Parameters (ExactInputSingleParams):│
│                                     │
│ tokenIn (address):                  │
│ 0xA0b86991c6218b36c1d19D4a2e9Eb... │
│ [USDC]                              │
│                                     │
│ tokenOut (address):                 │
│ 0xC02aaA39b223FE8D0A0e5C4F27eAD... │
│ [WETH]                              │
│                                     │
│ fee (uint24):                       │
│ 3000 (0.3%)                         │
│                                     │
│ recipient (address):                │
│ 0xYourSafe... (auto-filled)         │
│                                     │
│ deadline (uint256):                 │
│ 1735862400 (auto: now + 20 min)    │
│                                     │
│ amountIn (uint256):                 │
│ 100000000 (100 USDC, 6 decimals)   │
│                                     │
│ amountOutMinimum (uint256):         │
│ 30000000000000000 (0.03 ETH min)   │
│                                     │
│ sqrtPriceLimitX96 (uint160):        │
│ 0 (no limit)                        │
│                                     │
│ [Encode Transaction]                │
└─────────────────────────────────────┘
```

**Step 3: Encode complex function call**

```
Safe Wallet UI encodes:

const iface = new ethers.Interface(uniswapAbi)
const params = {
  tokenIn: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  tokenOut: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
  fee: 3000,
  recipient: safeAddress,
  deadline: Math.floor(Date.now() / 1000) + 1200,
  amountIn: '100000000',
  amountOutMinimum: '30000000000000000',
  sqrtPriceLimitX96: 0
}

const encodedData = iface.encodeFunctionData('exactInputSingle', [params])

→ "0x414bf389000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48..."
   (200+ bytes of encoded data)
```

**Step 4: Transaction preview with decoded parameters**

```
┌─────────────────────────────────────┐
│ Transaction Preview                 │
├─────────────────────────────────────┤
│ Contract Interaction                │
│                                     │
│ Contract: Uniswap V3 Router         │
│ Address: 0xE592...1564              │
│                                     │
│ Function: exactInputSingle          │
│                                     │
│ Decoded Call:                       │
│ • Swap 100 USDC → ETH               │
│ • Fee Tier: 0.3%                    │
│ • Minimum Output: 0.03 ETH          │
│ • Recipient: Your Safe              │
│ • Deadline: 20 minutes              │
│                                     │
│ Encoded Data (220 bytes):           │
│ 0x414bf389000000000000000000000000a│
│ 0b86991c6218b36c1d19d4a2e9eb0ce3606│
│ eb48...                             │
│                                     │
│ Transaction Size: ~300 bytes        │
│ QR Type: Standard (fits in one QR) │
│                                     │
│ [Generate QR Code]                  │
└─────────────────────────────────────┘
```

**Step 5: Generate QR and sign**

```
User clicks "Generate QR Code"
└─ QR displays EIP-712 data with full encoded call
   
Airgapped device shows:
┌──────────────────────┐
│ Sign Transaction?    │
├──────────────────────┤
│ Network: Ethereum    │
│ Safe: 0xYour...      │
│                      │
│ Contract Call:       │
│ To: 0xE592...1564    │
│                      │
│ Function:            │
│ exactInputSingle     │
│                      │
│ Data: 0x414bf389...  │
│ (220 bytes)          │
│                      │
│ ⚠️ Contract calls    │
│ can't be fully       │
│ decoded on device    │
│                      │
│ [Reject] [Approve]   │
└──────────────────────┘
```

**Important Note:** Hardware wallets can display:
- ✅ Contract address
- ✅ Function signature hash (0x414bf389...)
- ✅ Raw data
- ❌ **Cannot** decode complex parameters (struct tuples)

**Security:** User must verify on Safe UI before signing!

---

### Advanced: Multi-Step Contract Interaction

**Scenario:** Approve + Swap in one Safe multisig transaction

Users can batch multiple calls:

```
Transaction 1: Approve Uniswap to spend USDC
{
  to: "0xA0b8...eB48", // USDC
  value: "0",
  data: approve(uniswapRouter, 100000000),
  operation: 0
}

Transaction 2: Execute swap
{
  to: "0xE592...1564", // Uniswap
  value: "0",
  data: exactInputSingle(...),
  operation: 0
}

Combined using Safe's MultiSend:
{
  to: "0xMultiSend",
  value: "0",
  data: multiSend([tx1, tx2]),
  operation: 1 // DelegateCall
}
```

This creates ONE QR code for BOTH transactions!

---

## Flow 6: Error Recovery

### Error 1: Wrong Signature Scanned

**Scenario:** User scans signature from different transaction

```
Safe Wallet UI:
├─ Scans signature QR
├─ Parses signature
├─ Attempts verification:
│  ✗ signature does not match safeTxHash
├─ Shows error:
│  ┌─────────────────────────────┐
│  │ ⚠️ Invalid Signature        │
│  ├─────────────────────────────┤
│  │ This signature doesn't      │
│  │ match the current           │
│  │ transaction.                │
│  │                             │
│  │ Please scan the correct     │
│  │ signature QR code.          │
│  │                             │
│  │ [Try Again]                 │
│  └─────────────────────────────┘
└─ User can retry
```

### Error 2: Camera Permission Denied

```
Safe Wallet UI:
├─ Requests camera permission
├─ User denies
├─ Shows fallback:
│  ┌─────────────────────────────┐
│  │ Camera Access Required      │
│  ├─────────────────────────────┤
│  │ To scan QR codes, please    │
│  │ allow camera access.        │
│  │                             │
│  │ Or upload QR image:         │
│  │ [Choose File]               │
│  │                             │
│  │ [Grant Camera Access]       │
│  └─────────────────────────────┘
└─ File upload as fallback
```

### Error 3: Transaction Already Signed

**Scenario:** Owner tries to sign same transaction twice

```
Safe Wallet UI:
├─ User scans signature
├─ Backend API responds:
│  {
│    error: "SIGNATURE_DUPLICATE",
│    message: "You already signed this transaction"
│  }
├─ Shows message:
│  ┌─────────────────────────────┐
│  │ Already Signed ✓            │
│  ├─────────────────────────────┤
│  │ You've already signed this  │
│  │ transaction.                │
│  │                             │
│  │ Current signatures: 2 of 3  │
│  │ ✅ You                      │
│  │ ✅ Alice                    │
│  │ ⏳ Bob                      │
│  │                             │
│  │ [View Transaction]          │
│  └─────────────────────────────┘
└─ No duplicate stored
```

---

## Flow 6: Signature Verification

### Pre-Submission Verification

**Before submitting signature to backend:**

```typescript
// Safe Wallet UI verifies locally
const verifyBeforeSubmit = (signature, transaction) => {
  // 1. Parse signature
  const parsed = SignatureService.parseSignature(signature, transaction.eip712)
  
  // 2. Verify format
  if (!parsed.r || !parsed.s || !parsed.v) {
    throw new Error('Invalid signature format')
  }
  
  // 3. Recover signer
  const signer = parsed.signer
  
  // 4. Check if signer is owner
  const owners = await getOwners(safeAddress)
  if (!owners.includes(signer)) {
    throw new Error('Signer is not a Safe owner')
  }
  
  // 5. Check if already signed
  const existingSignatures = await getSignatures(safeTxHash)
  if (existingSignatures.some(sig => sig.owner === signer)) {
    throw new Error('Already signed')
  }
  
  // ✓ All checks passed
  return true
}
```

### Backend Verification

**Safe Transaction Service validates:**

```python
# Backend API
def submit_signature(safe_tx_hash, signature):
    # 1. Retrieve transaction
    tx = get_transaction(safe_tx_hash)
    
    # 2. Verify signature format
    if len(signature) != 132:  # 0x + 65 bytes * 2
        raise InvalidSignature
    
    # 3. Recover signer
    signer = recover_signer(tx.safe_tx_hash, signature)
    
    # 4. Check if signer is owner
    owners = get_safe_owners(tx.safe_address)
    if signer not in owners:
        raise NotAnOwner
    
    # 5. Check no duplicate
    if Signature.objects.filter(
        safe_tx_hash=safe_tx_hash,
        owner=signer
    ).exists():
        raise DuplicateSignature
    
    # 6. Store signature
    Signature.objects.create(
        safe_tx_hash=safe_tx_hash,
        owner=signer,
        signature=signature
    )
    
    # 7. Update transaction status
    update_transaction_status(safe_tx_hash)
    
    return {"status": "success"}
```

---

## Technical Sequence Diagrams

### Diagram 1: End-to-End Single Signature

```
┌─────┐          ┌──────┐          ┌─────────┐          ┌─────────┐
│User │          │ UI   │          │ Backend │          │Keystone │
└──┬──┘          └──┬───┘          └────┬────┘          └────┬────┘
   │                │                   │                     │
   │ Create TX      │                   │                     │
   ├───────────────>│                   │                     │
   │                │ Get Safe Info     │                     │
   │                ├──────────────────>│                     │
   │                │<──────────────────┤                     │
   │                │  (nonce, owners)  │                     │
   │                │                   │                     │
   │ Sign with QR   │                   │                     │
   ├───────────────>│                   │                     │
   │                │ Generate EIP-712  │                     │
   │                │ & QR Code         │                     │
   │                │                   │                     │
   │ Scan QR ───────┼───────────────────┼────────────────────>│
   │                │                   │                     │
   │                │                   │      Parse & Review │
   │                │                   │                     │
   │ Approve ───────┼───────────────────┼────────────────────>│
   │                │                   │                     │
   │                │                   │      Sign with Key  │
   │                │                   │                     │
   │ Scan Sig QR <──┼───────────────────┼─────────────────────┤
   │                │                   │                     │
   │                │ Parse & Verify    │                     │
   │                │ Signature         │                     │
   │                │                   │                     │
   │ Submit         │                   │                     │
   ├───────────────>│                   │                     │
   │                │ POST /confirmations                     │
   │                ├──────────────────>│                     │
   │                │<──────────────────┤                     │
   │                │   Success         │                     │
   │<───────────────┤                   │                     │
   │  Confirmed ✓   │                   │                     │
```

### Diagram 2: Multi-Signature Collection

```
┌────────┐   ┌────────┐   ┌────────┐   ┌─────────┐
│ Alice  │   │  Bob   │   │ Carol  │   │ Backend │
└───┬────┘   └───┬────┘   └───┬────┘   └────┬────┘
    │            │            │              │
    │ Create TX & Sign (QR)  │              │
    ├───────────────────────────────────────>│
    │            │            │   Sig 1 ✓    │
    │<───────────────────────────────────────┤
    │  "1 of 2"  │            │              │
    │            │            │              │
    │            │ Open Safe  │              │
    │            ├───────────────────────────>│
    │            │<───────────────────────────┤
    │            │  Get Pending TX            │
    │            │            │              │
    │            │ Sign (QR)  │              │
    │            ├───────────────────────────>│
    │            │            │   Sig 2 ✓    │
    │            │<───────────────────────────┤
    │            │  "2 of 2 ✓"│              │
    │            │            │              │
    │ Execute    │            │              │
    ├───────────────────────────────────────>│
    │            │            │              │
    │     execTransaction() on-chain          
    │<───────────────────────────────────────┤
    │         Success! ✅    │              │
```

---

## Summary

### Critical Success Factors

1. **EIP-712 Standard**: Human-readable, universally supported
2. **QR Code Reliability**: Standard QR for < 3KB, UR for larger
3. **Verification**: Multiple layers (UI, backend, contract)
4. **UX**: Clear status, error handling, progress indicators
5. **Compatibility**: Works with existing Safe infrastructure

### Benefits Over Traditional Methods

| Aspect | Traditional (Online) | Airgapped (QR) |
|--------|---------------------|----------------|
| **Security** | Keys in hot wallet | Keys never online |
| **Convenience** | One-click sign | Scan 2 QR codes |
| **Compatibility** | Requires wallet software | Any EIP-712 device |
| **Auditability** | Digital trail | Physical QR trail |
| **Resilience** | Depends on internet | Works offline |

---

**End of Flows Documentation**  
**Next:** Review [Milestone Plans](./00_OVERVIEW.md) for implementation details

