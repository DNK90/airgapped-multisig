---
sidebar_position: 4
title: QR Code Workflow & UI Modifications
---

# 🔄 QR CODE WORKFLOW - Flow Correction & UI Implementation Guide

## ⚠️ MAJOR UPDATE - EIP-712 Method

**IMPORTANT:** This document has been updated with the correct signing method.

**Previous version** described custom Safe transaction format (incorrect).

**Current version** uses **EIP-712 typed data signing** (correct and standard).

**📖 For complete EIP-712 details, see:** [EIP712_CORRECTION.md](./EIP712_CORRECTION)

---

## 🎯 QUICK SUMMARY - Correct Method

### What airgapped devices actually sign:

**✅ EIP-712 Typed Data** (Standard, all wallets support)

```json
{
  "types": { "SafeTx": [...] },
  "domain": { "chainId": 1, "verifyingContract": "0xSafe..." },
  "message": { "to": "0xRecip...", "value": "1000000..." }
}
```

**NOT** custom Safe transaction hash!

### Why EIP-712:
- ✅ Standard across all wallets (Keystone, Ledger, MetaMask, etc.)
- ✅ Human-readable display on devices
- ✅ No custom code needed
- ✅ Safe already uses this method

---

## ✅ FLOW CORRECTION

### ❌ Flow bạn mô tả (có một số điểm chưa chính xác)

```
1. User A chọn transfer 1 ETH to User B
2. Hiện QR code - chứa info send 1 ETH từ A → B (multisig)
3. Airgapped devices của User A quét QR, sign transaction
4. Devices của User A quét QR từ signed transaction
5. Devices gửi lên Ethereum
6. Contract thấy đủ signature, trigger send 1 ETH
```

**Vấn đề:**
1. ❌ "User A" không phải là người gửi - **Safe multisig** là người gửi
2. ❌ Không phải "devices của User A" - là **tất cả owners** (A, B, C...)
3. ❌ Signature collection cần **threshold** (ví dụ: 2 of 3 owners)
4. ❌ Contract không "trigger" - cần **execution transaction**

---

### ✅ FLOW CHÍNH XÁC

```
Setup: Safe Multisig có 3 owners (Owner A, Owner B, Owner C)
       Threshold: 2 of 3 signatures required
       Safe balance: 10 ETH

Goal: Send 1 ETH từ Safe → Recipient Address
```

#### Phase 1: Transaction Proposal (Owner A creates)

```
Step 1: Owner A mở Safe UI
Step 2: Create transaction:
        From: Safe Address (0xSafe123...)
        To: Recipient (0xRecipient...)
        Amount: 1 ETH

Step 3: UI generates Safe Transaction Hash
        safeTxHash = hash(to, value, data, nonce, ...)

Step 4: UI displays QR code containing:
        {
          "safeTxHash": "0xabc123...",
          "safe": "0xSafe123...",
          "to": "0xRecipient...",
          "value": "1000000000000000000", // 1 ETH in wei
          "data": "0x",
          "operation": 0,
          "safeTxGas": "0",
          "baseGas": "0",
          "gasPrice": "0",
          "gasToken": "0x0000...",
          "refundReceiver": "0x0000...",
          "nonce": 5
        }
```

#### Phase 2: Owner A Signs (Airgapped)

```
Step 5: Owner A's airgapped device scans QR code
Step 6: Airgapped device displays transaction for review:
        ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
        REVIEW SAFE TRANSACTION
        ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
        Safe: 0xSafe123...
        To: 0xRecipient...
        Amount: 1.0 ETH
        Safe TX Hash: 0xabc123...
        ━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Step 7: Owner A confirms and signs on airgapped device
        signature_A = sign(safeTxHash, privateKey_A)

Step 8: Airgapped device displays signature QR:
        {
          "safeTxHash": "0xabc123...",
          "signature": "0x1a2b3c...",
          "signer": "0xOwnerA..."
        }
```

#### Phase 3: Submit Owner A's Signature

```
Step 9: Owner A's online device (mobile/computer) scans signature QR

Step 10: Online device submits to Transaction Service:
         POST /api/v1/multisig-transactions/0xabc123.../confirmations/
         {
           "signature": "0x1a2b3c..."
         }

Step 11: Transaction Service validates and stores:
         - Verifies signature matches safeTxHash
         - Verifies signer is Safe owner
         - Stores signature
         - Updates status: "1 of 3 signatures"
```

#### Phase 4: Owner B Signs (Same Process)

```
Step 12: Owner B mở Safe UI
Step 13: Sees pending transaction (created by Owner A)
Step 14: Clicks "Sign"
Step 15: UI displays same transaction QR code
Step 16: Owner B's airgapped device scans QR
Step 17: Reviews and signs
Step 18: Airgapped displays signature QR
Step 19: Owner B's online device scans signature
Step 20: Submits signature to Transaction Service

Result: Transaction Service now has 2 signatures (A + B)
Status: "2 of 3 signatures - THRESHOLD MET ✓"
```

#### Phase 5: Execute Transaction (Any Owner)

```
Step 21: Any owner (A, B, or C) can execute now

Step 22: Online device calls Transaction Service:
         GET /api/v1/multisig-transactions/0xabc123.../
         Returns: All signatures (A + B)

Step 23: Online device builds execution transaction:
         {
           to: safeAddress,
           data: safe.execTransaction(
             to: "0xRecipient...",
             value: 1 ETH,
             signatures: [signature_A, signature_B] // Combined
           ),
           gas: 100000
         }

Step 24: Executor signs execution TX (pays gas)
         - This is DIFFERENT from Safe TX signatures
         - This is normal Ethereum transaction
         - Executor pays ~0.002 ETH gas

Step 25: Broadcast to Ethereum network

Step 26: Safe contract executes:
         function execTransaction(...) {
           // 1. Verify signatures
           checkSignatures(safeTxHash, [sig_A, sig_B])
           
           // 2. Verify threshold met (2 >= 2) ✓
           
           // 3. Execute internal transaction
           recipient.call{value: 1 ETH}()
           
           // 4. Emit event
           emit ExecutionSuccess(safeTxHash)
         }

Step 27: 1 ETH transferred from Safe → Recipient ✓
```

---

## 🔧 KEY CORRECTIONS

### Correction 1: Sender là Safe, không phải Owner A

```
❌ Wrong: "send 1 ETH từ A → B"
✅ Correct: "send 1 ETH từ Safe → Recipient"

Owner A chỉ là người:
- Propose transaction
- Sign transaction
Nhưng KHÔNG phải người gửi tiền!
```

### Correction 2: Cần Multiple Owners Sign

```
❌ Wrong: "Airgapped devices của user A"
✅ Correct: "Airgapped devices của TỪNG OWNER"

Nếu Safe có threshold 2 of 3:
- Owner A signs → 1 signature
- Owner B signs → 2 signatures (threshold met!)
- Owner C optional → 3 signatures (extra)

Cần ít nhất 2 owners sign!
```

### Correction 3: Two Types of Transactions

```
Type 1: SAFE TRANSACTION (Multi-sig)
- Created by Owner A
- Signed by Owner A (airgapped)
- Signed by Owner B (airgapped)
- safeTxHash = hash(transaction params)
- NOT sent to blockchain yet!

Type 2: EXECUTION TRANSACTION (Single-sig)
- Created by any owner/executor
- Signed by executor (pays gas)
- Contains Type 1 signatures
- Sent to blockchain
- Triggers Safe.execTransaction()
```

### Correction 4: Contract Verification

```
❌ Wrong: "Contract thấy đủ signature, trigger send"
✅ Correct: "Contract verifies signatures, then executes"

Safe contract:
1. Receives execTransaction() call
2. Verifies signatures are valid
3. Checks threshold met (2 >= 2)
4. Executes internal transaction
5. Transfers 1 ETH from Safe → Recipient
```

---

## 🎯 COMPLETE CORRECTED FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────┐
│                    OWNER A (Proposer)                       │
├─────────────────────────────────────────────────────────────┤
│ 1. Create TX in Safe UI                                    │
│    From: Safe 0xSafe123...                                 │
│    To: 0xRecipient...                                      │
│    Amount: 1 ETH                                           │
│                                                            │
│ 2. UI generates safeTxHash                                 │
│    safeTxHash = 0xabc123...                                │
│                                                            │
│ 3. UI displays TX QR code ██████                           │
│                           ██████                           │
└─────────────┬───────────────────────────────────────────────┘
              │
              ▼ Scan QR
┌─────────────────────────────────────────────────────────────┐
│              OWNER A - AIRGAPPED DEVICE                     │
├─────────────────────────────────────────────────────────────┤
│ 4. Import TX data via QR                                   │
│                                                            │
│ 5. Review transaction:                                     │
│    ━━━━━━━━━━━━━━━━━━━━━                                  │
│    Safe: 0xSafe123...                                      │
│    To: 0xRecipient...                                      │
│    Amount: 1 ETH                                           │
│    ━━━━━━━━━━━━━━━━━━━━━                                  │
│                                                            │
│ 6. Sign with private key                                   │
│    signature_A = sign(0xabc123...)                         │
│                                                            │
│ 7. Display signature QR ██████                             │
│                         ██████                             │
└─────────────┬───────────────────────────────────────────────┘
              │
              ▼ Scan signature QR
┌─────────────────────────────────────────────────────────────┐
│              OWNER A - ONLINE DEVICE                        │
├─────────────────────────────────────────────────────────────┤
│ 8. Import signature                                         │
│                                                            │
│ 9. Submit to Transaction Service                           │
│    POST /confirmations/ { signature_A }                    │
│                                                            │
│ Status: 1 of 3 signatures ⏳                                │
└─────────────────────────────────────────────────────────────┘
              │
              ▼ Transaction Service stores signature
┌─────────────────────────────────────────────────────────────┐
│                    OWNER B (Signer)                         │
├─────────────────────────────────────────────────────────────┤
│ 10. Open Safe UI                                           │
│                                                            │
│ 11. See pending transaction                                │
│     Status: Awaiting signatures (1 of 3)                   │
│                                                            │
│ 12. Click "Sign"                                           │
│                                                            │
│ 13. UI displays SAME TX QR code ██████                     │
└─────────────┬───────────────────────────────────────────────┘
              │
              ▼ Scan QR
┌─────────────────────────────────────────────────────────────┐
│              OWNER B - AIRGAPPED DEVICE                     │
├─────────────────────────────────────────────────────────────┤
│ 14. Import same TX data                                    │
│                                                            │
│ 15. Review (same safeTxHash!)                              │
│                                                            │
│ 16. Sign with private key                                  │
│     signature_B = sign(0xabc123...)                        │
│                                                            │
│ 17. Display signature QR ██████                            │
└─────────────┬───────────────────────────────────────────────┘
              │
              ▼ Scan signature QR
┌─────────────────────────────────────────────────────────────┐
│              OWNER B - ONLINE DEVICE                        │
├─────────────────────────────────────────────────────────────┤
│ 18. Import signature                                        │
│                                                            │
│ 19. Submit to Transaction Service                          │
│     POST /confirmations/ { signature_B }                   │
│                                                            │
│ Status: 2 of 3 signatures ✓ THRESHOLD MET!                 │
└─────────────────────────────────────────────────────────────┘
              │
              ▼ Ready to execute
┌─────────────────────────────────────────────────────────────┐
│                  ANY OWNER (Executor)                       │
├─────────────────────────────────────────────────────────────┤
│ 20. Click "Execute"                                         │
│                                                            │
│ 21. Fetch all signatures from Transaction Service          │
│     GET /multisig-transactions/0xabc123.../                │
│     Returns: [signature_A, signature_B]                    │
│                                                            │
│ 22. Build execution transaction:                           │
│     to: Safe contract                                      │
│     data: execTransaction(                                 │
│       to: 0xRecipient...,                                  │
│       value: 1 ETH,                                        │
│       signatures: [sig_A, sig_B]                           │
│     )                                                      │
│                                                            │
│ 23. Sign execution TX (pays gas ~0.002 ETH)                │
│                                                            │
│ 24. Broadcast to Ethereum                                  │
└─────────────┬───────────────────────────────────────────────┘
              │
              ▼ On-chain execution
┌─────────────────────────────────────────────────────────────┐
│                 SAFE SMART CONTRACT                         │
├─────────────────────────────────────────────────────────────┤
│ 25. execTransaction() called                                │
│                                                            │
│ 26. Verify signatures:                                     │
│     ✓ Recover signer A from signature_A                    │
│     ✓ Recover signer B from signature_B                    │
│     ✓ Check both are owners                                │
│     ✓ Check threshold: 2 >= 2 ✓                            │
│                                                            │
│ 27. Execute internal transaction:                          │
│     recipient.call{value: 1 ETH}()                         │
│                                                            │
│ 28. Emit ExecutionSuccess(0xabc123...)                     │
└─────────────┬───────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────┐
│                        RESULT                               │
├─────────────────────────────────────────────────────────────┤
│ ✅ 1 ETH transferred from Safe → Recipient                  │
│ ✅ Transaction executed on-chain                            │
│ ✅ All owners can see in transaction history                │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ UI MODIFICATIONS NEEDED

### Current Safe UI

**Already has:**
- ✅ Transaction creation
- ✅ Signature submission API
- ✅ Display pending transactions
- ✅ Execute button

**Missing for QR workflow:**
- ❌ QR code generation (export TX)
- ❌ QR code scanning (import signature)
- ❌ Airgapped workflow UI

---

### Modification 1: Add QR Export (Transaction Data)

**File:** `safe-wallet-monorepo/src/components/tx/SignTransaction/index.tsx`

**Add button:**
```typescript
import QRCode from 'qrcode'

function SignTransaction({ safeTx }: Props) {
  const [showQR, setShowQR] = useState(false)
  
  // Generate QR code with transaction data
  const exportTransactionQR = async () => {
    const txData = {
      safeTxHash: safeTx.safeTxHash,
      safe: safeTx.safe,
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
    
    const qrDataURL = await QRCode.toDataURL(
      JSON.stringify(txData),
      {
        errorCorrectionLevel: 'H',
        width: 400,
        margin: 2
      }
    )
    
    setQRImage(qrDataURL)
    setShowQR(true)
  }
  
  return (
    <Box>
      {/* Existing sign buttons */}
      <Button onClick={signWithMetaMask}>
        Sign with MetaMask
      </Button>
      
      {/* NEW: QR code export button */}
      <Button onClick={exportTransactionQR}>
        🔐 Sign with Airgapped Device (QR)
      </Button>
      
      {/* QR code modal */}
      {showQR && (
        <QRCodeModal
          qrImage={qrImage}
          title="Scan with Airgapped Device"
          instructions={[
            '1. Open airgapped signing app',
            '2. Scan this QR code',
            '3. Review transaction details',
            '4. Sign on airgapped device',
            '5. Return here to import signature'
          ]}
          onClose={() => setShowQR(false)}
        />
      )}
    </Box>
  )
}
```

**Effort:** 1-2 days  
**Priority:** HIGH

---

### Modification 2: Add QR Import (Signature)

**File:** `safe-wallet-monorepo/src/components/tx/SignTransaction/ImportSignature.tsx`

**Add scanner:**
```typescript
import { QrScanner } from '@components/QrScanner'

function ImportSignature({ safeTxHash }: Props) {
  const [scanning, setScanning] = useState(false)
  
  const handleQRScan = async (data: string) => {
    try {
      const signature = JSON.parse(data)
      
      // Validate signature data
      if (signature.safeTxHash !== safeTxHash) {
        throw new Error('Signature is for different transaction!')
      }
      
      // Submit to Transaction Service
      await submitSignature({
        safeTxHash: signature.safeTxHash,
        signature: signature.signature
      })
      
      showSuccess('Signature imported successfully!')
      setScanning(false)
      
    } catch (error) {
      showError('Invalid signature QR code')
    }
  }
  
  return (
    <Box>
      <Button onClick={() => setScanning(true)}>
        📱 Import Signature from QR
      </Button>
      
      {scanning && (
        <QrScanner
          onScan={handleQRScan}
          onClose={() => setScanning(false)}
        />
      )}
    </Box>
  )
}
```

**Effort:** 2-3 days  
**Priority:** HIGH

---

### Modification 3: Airgapped Workflow UI

**File:** `safe-wallet-monorepo/src/pages/transactions/AirgappedFlow/index.tsx` (NEW)

**Create wizard:**
```typescript
function AirgappedSigningWizard({ safeTx }: Props) {
  const [step, setStep] = useState(1)
  
  return (
    <Stepper activeStep={step}>
      {/* Step 1: Export Transaction */}
      <Step>
        <StepLabel>Export Transaction</StepLabel>
        <StepContent>
          <Typography>
            Scan this QR code with your airgapped device
          </Typography>
          <QRCodeDisplay data={safeTx} />
          <Button onClick={() => setStep(2)}>
            Next: Sign on Airgapped Device
          </Button>
        </StepContent>
      </Step>
      
      {/* Step 2: Instructions */}
      <Step>
        <StepLabel>Sign on Airgapped Device</StepLabel>
        <StepContent>
          <Typography>
            1. Review transaction on airgapped device<br/>
            2. Confirm details match<br/>
            3. Sign transaction<br/>
            4. Device will display signature QR
          </Typography>
          <Button onClick={() => setStep(3)}>
            Next: Import Signature
          </Button>
        </StepContent>
      </Step>
      
      {/* Step 3: Import Signature */}
      <Step>
        <StepLabel>Import Signature</StepLabel>
        <StepContent>
          <Typography>
            Scan signature QR from airgapped device
          </Typography>
          <QRScanner onScan={handleSignatureImport} />
        </StepContent>
      </Step>
      
      {/* Step 4: Done */}
      <Step>
        <StepLabel>Complete</StepLabel>
        <StepContent>
          <Typography>
            ✅ Signature submitted!<br/>
            Status: {confirmations}/{threshold} signatures
          </Typography>
        </StepContent>
      </Step>
    </Stepper>
  )
}
```

**Effort:** 3-4 days  
**Priority:** MEDIUM

---

## 📦 DEPENDENCIES TO ADD

**Package.json:**
```json
{
  "dependencies": {
    "qrcode": "^1.5.3",
    "qr-scanner": "^1.4.2",
    "@zxing/library": "^0.20.0"
  }
}
```

**Install:**
```bash
cd safe-wallet-monorepo
npm install qrcode qr-scanner @zxing/library
```

---

## 🎯 IMPLEMENTATION TIMELINE

### Week 1: Core QR Functionality

**Days 1-2:** QR code generation
- Add QRCode library
- Create export transaction component
- Test QR generation

**Days 3-4:** QR code scanning
- Add QR scanner library
- Create import signature component
- Test scanning

**Day 5:** Integration
- Connect to existing sign flow
- API integration
- Testing

---

### Week 2: UI Polish & Testing

**Days 1-2:** Wizard UI
- Create step-by-step wizard
- Add instructions
- Polish UX

**Days 3-4:** Testing
- Test complete flow
- Multiple signatures
- Error cases

**Day 5:** Documentation
- User guide
- Screenshots
- Video tutorial

---

## ✅ COMPLETE WORKFLOW EXAMPLE

**Scenario:** Safe with 3 owners (Alice, Bob, Carol), threshold 2 of 3

### Step-by-Step

```
1. Alice creates transaction:
   - Opens Safe UI
   - New Transaction → Send Assets
   - To: 0xRecipient...
   - Amount: 1 ETH
   - Click "Create"

2. Transaction Service creates pending TX:
   - safeTxHash: 0xabc123...
   - Status: 0 of 3 signatures

3. Alice signs (airgapped):
   - Click "Sign with Airgapped Device"
   - QR code appears
   - Scan with Keystone/AirGap device
   - Review on device
   - Sign on device
   - Device shows signature QR
   - Scan signature with phone
   - Submit to Transaction Service
   - Status: 1 of 3 signatures

4. Bob signs (airgapped):
   - Opens Safe UI
   - Sees pending transaction
   - Click "Sign"
   - Same QR process
   - Status: 2 of 3 signatures ✓ THRESHOLD MET

5. Anyone executes:
   - Click "Execute"
   - MetaMask prompts for gas
   - Sign execution TX
   - Broadcast to Ethereum
   - Safe contract verifies signatures
   - Executes: 1 ETH → Recipient
   - Done! ✅
```

---

## 🔐 SECURITY CHECKS IN UI

**Before displaying TX QR:**
```typescript
// Verify transaction data
const validateTransaction = (tx) => {
  if (!tx.safeTxHash) throw new Error('Missing safeTxHash')
  if (!isAddress(tx.to)) throw new Error('Invalid recipient')
  if (tx.value < 0) throw new Error('Invalid amount')
  return true
}
```

**Before accepting signature:**
```typescript
// Verify signature data
const validateSignature = (sig, expectedTxHash) => {
  if (sig.safeTxHash !== expectedTxHash) {
    throw new Error('Signature for wrong transaction!')
  }
  if (!isValidSignature(sig.signature)) {
    throw new Error('Invalid signature format')
  }
  return true
}
```

---

## 📋 SUMMARY

### Flow bạn mô tả vs Correct flow

| Aspect | Bạn mô tả | Correct |
|--------|-----------|---------|
| Sender | User A | Safe multisig |
| Signers | User A's devices | Multiple owners (A, B, C) |
| Signatures needed | User A signs | 2 of 3 owners sign |
| QR codes | 1 TX QR, multiple sig QRs | 1 TX QR (same for all), 1 sig QR per owner |
| Execution | Automatic when enough sigs | Manual execute step |
| Gas payment | Not mentioned | Executor pays gas |

### UI Modifications Needed

1. ✅ QR code export (TX data)
2. ✅ QR code import (signature)
3. ✅ Wizard UI (optional)

**Effort:** 2 weeks  
**Priority:** HIGH  
**Dependencies:** qrcode, qr-scanner libraries

---

**🎯 Next step: Implement QR export/import in Safe UI following this corrected flow!**

