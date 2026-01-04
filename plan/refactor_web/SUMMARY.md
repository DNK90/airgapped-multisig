# Safe Wallet Web Refactoring Plan - SUMMARY

**Created:** January 2, 2026  
**Updated:** January 2, 2026 (Added Manual Transaction Builder Requirements)  
**Status:** ✅ Complete & Ready for Implementation

---

## 📦 What Was Created

A comprehensive 14-week refactoring plan for adding **airgapped signing support** to Safe Wallet Web, including **manual transaction builder** with ABI support.

### Documentation Delivered

| File | Lines | Purpose |
|------|-------|---------|
| **INDEX.md** | 303 | Quick reference guide - START HERE |
| **README.md** | 385 | Complete documentation index and guide |
| **00_OVERVIEW.md** | 326 | High-level project overview and timeline |
| **FLOWS_COMPLETE.md** | 1056 | 8 detailed user flows (incl. 2 NEW flows) |
| **01_MILESTONE_FOUNDATION.md** | 654 | Week 1-2: Setup, POCs, architecture |
| **02_MILESTONE_QR_GENERATION.md** | 966+ | Week 3-4: QR generation + **Transaction Builder** |
| **03_MILESTONE_QR_SCANNING.md** | 643 | Week 5-6: QR scanning implementation |
| **04-07_REMAINING_MILESTONES.md** | 490 | Week 7-14: Integration, testing, deployment |

**Total:** ~4,800 lines of comprehensive planning documentation

---

## 🆕 NEW Requirements Added

### 1. Manual Transaction Builder UI

**Location:** Milestone 2 (Task 2.0)

**Features:**
- ✅ **Mode 1: Simple Transfer**
  - Input recipient address manually
  - Input amount to send (in ETH)
  - Validation: address format, amount > 0, sufficient balance
  - Auto-converts ETH to wei

- ✅ **Mode 2: Contract Interaction**
  - Input contract address
  - Paste contract ABI (JSON format)
  - UI parses ABI and extracts functions
  - Select function from dropdown
  - Auto-generates input fields based on function parameters
  - Supports complex types (structs, tuples, arrays)
  - Encodes function call using ethers.js
  - Shows decoded preview before QR generation

**Code Example:**
```typescript
// Simple Transfer
{
  to: "0x1234...",
  value: "2500000000000000000", // 2.5 ETH
  data: "0x",
  operation: 0
}

// Contract Call (ERC-20 transfer)
{
  to: "0xA0b8...", // USDC contract
  value: "0",
  data: "0xa9059cbb0000...", // encoded transfer(recipient, amount)
  operation: 0
}
```

### 2. New User Flows

**Flow 0: Manual Transaction Builder**
- Detailed walkthrough of creating transactions manually
- Shows UI mockups for both simple and contract modes
- Example: Creating a USDC transfer using ABI

**Flow 5: Contract Interaction with ABI**
- Real-world example: Uniswap V3 token swap
- Shows how to handle complex structs/tuples
- Explains hardware wallet limitations for complex contracts
- Includes multi-step transactions (approve + swap)

---

## 🎯 Key Features Summary

### Core Airgapped Signing (Original Plan)
1. ✅ QR code generation (standard + animated)
2. ✅ QR code scanning (camera + file upload)
3. ✅ EIP-712 signing standard
4. ✅ Multi-signature collection
5. ✅ Hardware wallet support (Keystone, Ledger)

### NEW: Manual Transaction Builder
6. ✅ Simple ETH transfer builder
7. ✅ Contract ABI input and parsing
8. ✅ Function selector with auto-generated parameter inputs
9. ✅ Complex type support (structs, tuples, arrays)
10. ✅ Function call encoding with ethers.js
11. ✅ Decoded preview before signing

---

## 📊 Implementation Breakdown

### Milestone 2 Updates (QR Generation)

**NEW Tasks Added:**

**Task 2.0.1: Create Manual Transaction Builder Component** (3 days)
- Component: `TransactionBuilder/index.tsx`
- Features:
  - Tab switcher (Simple / Contract)
  - Simple mode: recipient + amount inputs
  - Contract mode: address + ABI + function selector
  - Parameter inputs auto-generated from ABI
  - Validation and encoding
- Test coverage: Unit + integration tests
- ~400 lines of code

**Task 2.0.2: Integrate Transaction Builder with QR Flow** (1 day)
- Component: `ManualTransactionFlow/index.tsx`
- Features:
  - Step-by-step wizard
  - Transaction preview
  - QR generation integration
- ~150 lines of code

### Flow Documentation Updates

**FLOWS_COMPLETE.md** now includes:

1. **Flow 0: Manual Transaction Builder (NEW)**
   - Use Case 1: Manual ETH transfer
   - Use Case 2: Contract interaction with ABI
   - UI mockups for both modes
   - Step-by-step walkthrough
   - ~200 lines of detailed flow

2. **Flow 5: Contract Interaction with ABI (NEW)**
   - Real example: Uniswap V3 swap
   - Complex struct encoding
   - Hardware wallet display limitations
   - Multi-step transactions
   - ~150 lines of detailed flow

---

## 🔧 Technical Implementation

### Dependencies (No Change)
```json
{
  "qrcode.react": "^3.1.0",
  "@zxing/browser": "^0.1.5",
  "@keystonehq/bc-ur-registry-eth": "^0.8.0",
  "@keystonehq/animated-qr": "latest",
  "ethers": "^6.x" // Already exists
}
```

### New Components

```
src/features/airgapped-signing/
├─ components/
│  ├─ TransactionBuilder/           ← NEW
│  │  ├─ index.tsx
│  │  ├─ SimpleTransferMode.tsx
│  │  ├─ ContractInteractionMode.tsx
│  │  └─ TransactionBuilder.test.tsx
│  ├─ ManualTransactionFlow/        ← NEW
│  │  ├─ index.tsx
│  │  └─ ManualTransactionFlow.test.tsx
│  ├─ QRCodeDisplay/
│  ├─ AnimatedQRDisplay/
│  ├─ QRCodeScanner/
│  └─ AnimatedQRScanner/
├─ hooks/
│  ├─ useTransactionBuilder.ts      ← NEW
│  ├─ useABIParsing.ts              ← NEW
│  ├─ useQRCodeGeneration.ts
│  ├─ useQRCodeScanning.ts
│  └─ useSignatureCollection.ts
└─ services/
   ├─ abiEncodingService.ts         ← NEW
   ├─ transactionBuilderService.ts  ← NEW
   ├─ qrCodeService.ts
   ├─ urEncodingService.ts
   ├─ eip712Service.ts
   └─ signatureService.ts
```

### Code Estimate

**Original Plan:** ~3,000 lines of code
**With Manual Transaction Builder:** ~3,600 lines of code (+20%)

Breakdown:
- TransactionBuilder component: ~400 lines
- ManualTransactionFlow: ~150 lines
- ABIEncodingService: ~200 lines
- TransactionBuilderService: ~150 lines
- Tests for above: ~300 lines
- **Total added:** ~1,200 lines (includes comments & tests)
- **Net increase:** ~600 lines (deduplicate existing utils)

---

## 📅 Timeline Impact

**Original:** 14 weeks (7 milestones)  
**With Manual Transaction Builder:** 14 weeks (no change)

**Reason:** Task 2.0 (4 days) fits within Milestone 2's buffer time

**Milestone 2 Breakdown (Updated):**
- Week 3 Day 1-3: Task 2.0.1 (Transaction Builder Component)
- Week 3 Day 4: Task 2.0.2 (Integration)
- Week 3 Day 5 - Week 4: Tasks 2.1-2.3 (QR services, components)

---

## ✅ Benefits of Manual Transaction Builder

### For Users
1. **Flexibility**: Create any transaction type
2. **Advanced Control**: Call any contract function
3. **No UI Dependency**: Don't need preset flows for every action
4. **Emergency Access**: Can call recovery functions manually

### For Developers
1. **Testing**: Easy to test airgapped signing with custom transactions
2. **Debugging**: Can construct exact transactions for debugging
3. **Contract Development**: Test new contracts before UI integration

### For Safe Ecosystem
1. **Future-Proof**: Supports any future contract without UI changes
2. **DAO Governance**: Can encode complex governance proposals
3. **DeFi Integration**: Interact with any DeFi protocol
4. **NFT Operations**: Custom NFT contract interactions

---

## 🎯 Success Criteria (Updated)

### Must Achieve
- ✅ QR generation for 100% of Safe transaction types
- ✅ **Manual transaction builder for simple transfers** ⭐
- ✅ **ABI-based contract interaction** ⭐
- ✅ **Complex parameter encoding (structs, tuples)** ⭐
- ✅ EIP-712 signing on all supported chains
- ✅ Support 3+ hardware wallet types
- ✅ Multi-sig collection up to 20 owners
- ✅ Zero backend modifications
- ✅ Test coverage >= 80%

### Additional Testing Required
- [ ] Test with various ABIs (ERC-20, ERC-721, Uniswap, etc.)
- [ ] Test complex structs and nested tuples
- [ ] Test parameter validation for all types
- [ ] Test encoding edge cases
- [ ] User testing with non-technical users

---

## 📚 How to Use This Plan

### For Project Kickoff
1. **Read:** INDEX.md (this file)
2. **Review:** README.md for team orientation
3. **Study:** FLOWS_COMPLETE.md for user experience

### For Implementation
1. **Start:** Milestone 1 (Foundation)
2. **Build:** Milestone 2 with NEW Task 2.0 first
3. **Test:** Use Transaction Builder for all subsequent testing
4. **Deploy:** Milestone 7

### For Stakeholders
- **Overview:** See "Key Features Summary" above
- **Timeline:** 14 weeks, no change
- **Cost:** ~20% more code, same timeline
- **ROI:** Massive flexibility gain for users

---

## 🎉 Ready to Implement!

This plan is **complete and actionable**:
- ✅ All requirements captured
- ✅ Manual Transaction Builder fully specified
- ✅ Code examples provided
- ✅ UI mockups included
- ✅ Test cases defined
- ✅ Timeline realistic
- ✅ Zero backend changes

**Next Steps:**
1. Team review and approval
2. Assign roles (see README.md)
3. Begin Milestone 1
4. Build Transaction Builder in Milestone 2

---

**Questions?** Check:
- Technical details → Milestone files
- User flows → FLOWS_COMPLETE.md
- Architecture → 00_OVERVIEW.md
- Getting started → README.md

---

**Status:** 📋 Ready for Implementation  
**Confidence Level:** ✅ High (complete specs, realistic timeline)  
**Last Updated:** January 2, 2026

