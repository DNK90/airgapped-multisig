# Safe Wallet Web - Airgapped Refactoring Plan Overview

**Created:** January 2, 2026  
**Project:** Safe Multisig Airgapped Support  
**Scope:** Web Frontend Refactoring for QR-based Airgapped Signing

---

## ⚠️ AI PROCESSING NOTES

**Instructions for AI:**
1. ✅ This is overview documentation - no task tracking here
2. ✅ Update dates and status as milestones complete
3. ❌ DO NOT create separate summary files
4. ✅ Keep this file as high-level reference only

---

## 🎯 Objectives

Refactor Safe Wallet Web (`repos/safe-wallet-monorepo/apps/web`) to support airgapped signing workflow through QR codes, maintaining 100% compatibility with existing backend infrastructure.

### Key Goals
1. ✅ Add QR code generation for unsigned transactions (EIP-712 format)
2. ✅ Add QR code scanning for signed transactions  
3. ✅ Support multiple signature collection via QR codes
4. ✅ Maintain backward compatibility with existing wallet connections
5. ✅ No backend modifications required
6. ✅ Support Keystone, Ledger, and other airgapped hardware wallets

---

## 🏗️ Architecture Overview

### Current Flow (Online Wallets)
```
User → UI → Web3 Provider (WalletConnect/Injected) → Sign Transaction → Submit to Backend
```

### New Flow (Airgapped Wallets)
```
User → UI → Generate QR (EIP-712 data) 
         ↓
    Airgapped Device scans QR
         ↓
    Device signs → Displays signature QR
         ↓
    UI scans signature QR → Submit to Backend
```

### Hybrid Support
Both flows coexist - user can choose their preferred signing method per transaction.

---

## 📦 Deliverables

### Core Features
1. **QR Code Transaction Export**
   - EIP-712 typed data format
   - Multiple encoding formats (UR, JSON, Base64)
   - Animated QR for large payloads

2. **QR Code Signature Import**
   - Camera-based scanning
   - File upload support
   - Multi-signature aggregation

3. **Airgapped Wallet Module**
   - New wallet type in onboard configuration
   - QR-based transaction signing
   - Session management for multi-owner safes

4. **UI/UX Enhancements**
   - Transaction preview with QR option
   - Signature collection status
   - Hardware wallet compatibility indicators

---

## 🔄 User Flows

### Flow 1: Create & Sign Transaction (Single Owner - Airgapped)
```
1. User opens Safe Dashboard
2. Creates transaction (Send 1 ETH to recipient)
3. Reviews transaction details
4. Clicks "Sign with QR Code" instead of "Sign with Wallet"
5. UI generates QR code with EIP-712 data
6. User scans with Keystone/Ledger
7. Device shows human-readable transaction
8. User confirms on device
9. Device displays signature QR
10. UI scans signature QR
11. Signature submitted to backend
12. Transaction ready for execution
```

### Flow 2: Multi-Signature Collection (3 of 5 Safe)
```
Setup: Safe with 5 owners, threshold = 3
Goal: Send 10 ETH to charity

1. Owner A creates transaction proposal
2. Owner A signs with QR code (1/3 signatures)
3. Transaction saved to backend with 1 signature

4. Owner B opens same Safe
5. Sees pending transaction
6. Clicks "Sign with QR Code"
7. Scans transaction QR with their device
8. Signs and shows signature QR
9. UI scans, submits signature (2/3 signatures)

10. Owner C repeats steps 5-9 (3/3 signatures)
11. Threshold reached - transaction executable

12. Any owner clicks "Execute"
13. Execution transaction sent to blockchain
14. Safe contract validates 3 signatures
15. Transaction executed ✅
```

### Flow 3: Hybrid Signing (Mix of Online & Airgapped)
```
Safe: 4 owners (A=MetaMask, B=Keystone, C=Ledger Live, D=WalletConnect)
Threshold: 2 of 4

1. Owner A creates tx, signs with MetaMask (online wallet)
2. Owner B signs with Keystone (QR code)
3. Threshold reached → Execute
```

---

## 🗂️ Milestones Structure

### Milestone 1: Foundation & Infrastructure (Week 1-2)
**Files:** `01_MILESTONE_FOUNDATION.md`
- Project setup & dependencies
- QR code libraries evaluation
- Data format specification (EIP-712)
- Development environment setup

### Milestone 2: QR Code Generation (Week 3-4)
**Files:** `02_MILESTONE_QR_GENERATION.md`
- EIP-712 payload builder
- QR code generator component
- Animated QR for large data
- Transaction serialization

### Milestone 3: QR Code Scanning (Week 5-6)
**Files:** `03_MILESTONE_QR_SCANNING.md`
- Camera integration
- QR scanner component
- Signature deserialization
- File upload support

### Milestone 4: Wallet Module Integration (Week 7-8)
**Files:** `04_MILESTONE_WALLET_MODULE.md`
- Airgapped wallet module for web3-onboard
- Signing flow state management
- Multi-signature collection
- Session persistence

### Milestone 5: UI/UX Implementation (Week 9-10)
**Files:** `05_MILESTONE_UI_UX.md`
- Transaction review UI
- Signature collection progress
- QR modal dialogs
- Mobile responsive design

### Milestone 6: Testing & Integration (Week 11-12)
**Files:** `06_MILESTONE_TESTING.md`
- Unit tests
- Integration tests
- E2E tests with Cypress
- Hardware wallet testing

### Milestone 7: Documentation & Deployment (Week 13-14)
**Files:** `07_MILESTONE_DEPLOYMENT.md`
- User documentation
- Developer documentation
- Deployment configurations
- Production rollout

---

## 🔧 Technical Stack

### New Dependencies
```json
{
  "@keystonehq/bc-ur-registry-eth": "^0.8.0",  // UR encoding for Keystone
  "@zxing/browser": "^0.1.5",                    // QR scanning
  "qrcode.react": "^3.1.0",                      // QR generation
  "ethers": "^6.x" // Already exists
}
```

### Existing Stack (No Changes)
- Next.js (React framework)
- TypeScript
- ethers.js (blockchain interactions)
- web3-onboard (wallet connections)
- Redux/Zustand (state management)

---

## 📊 Success Metrics

### Functional Requirements
- ✅ Generate QR codes for 100% of Safe transaction types
- ✅ Support EIP-712 signing on all supported chains
- ✅ Scan & parse signatures from 3+ hardware wallet types
- ✅ Handle multi-signature collection for safes up to 20 owners
- ✅ Zero backend modifications

### Performance Requirements
- QR code generation: < 500ms
- QR code scanning: < 2s per code
- No degradation of existing wallet performance
- Support transactions up to 10KB in QR codes

### UX Requirements
- Clear signing status indicators
- Error handling with user-friendly messages
- Mobile-responsive QR displays
- Accessibility compliance (WCAG 2.1)

---

## 🚧 Known Constraints & Considerations

### Technical Constraints
1. **QR Code Size Limit**: Standard QR codes max ~3KB
   - Solution: Animated QR codes for large transactions
   - Solution: UR (Uniform Resources) encoding

2. **Camera Permissions**: Web apps need user permission
   - Solution: Clear prompts & fallback to file upload
   - Solution: Desktop app consideration for better UX

3. **Backend Compatibility**: Cannot modify transaction service
   - Solution: Use existing signature submission endpoints
   - Advantage: EIP-712 signatures are standard Ethereum signatures

### Security Considerations
1. **QR Code Display**: Prevent screen recording
   - Implement blur on window unfocus
   - Add user warnings

2. **Signature Verification**: Validate before submission
   - Verify signature matches expected signer
   - Check against Safe owners list

3. **Transaction Replay**: Use nonce properly
   - Backend already handles this
   - UI should show current nonce

---

## 📝 Dependencies & Prerequisites

### Required Services (Already Available)
- ✅ safe-transaction-service (running)
- ✅ safe-client-gateway (running)
- ✅ safe-config-service (running)
- ✅ Ethereum RPC endpoint (Infura/custom)

### Development Environment
- Node.js 18+
- Yarn 4.x (Corepack)
- Docker (for local backend testing)
- Camera-enabled device (for QR testing)

### External Integrations
- Keystone hardware wallet (for testing)
- Ledger device with Ledger Live (optional)
- AirGap Vault (optional)

---

## 🗓️ Timeline Summary

| Milestone | Duration | Key Deliverable |
|-----------|----------|-----------------|
| 1. Foundation | 2 weeks | Environment setup, specs |
| 2. QR Generation | 2 weeks | Working QR code export |
| 3. QR Scanning | 2 weeks | Working QR code import |
| 4. Wallet Module | 2 weeks | Airgapped wallet integration |
| 5. UI/UX | 2 weeks | Complete user interface |
| 6. Testing | 2 weeks | Full test coverage |
| 7. Deployment | 2 weeks | Production ready |
| **Total** | **14 weeks** | **Full airgapped support** |

---

## 📚 Related Documentation

- [WALLETCONNECT_INFURA_ANALYSIS.md](../../docs/WALLETCONNECT_INFURA_ANALYSIS.md) - Current architecture analysis
- [QR_WORKFLOW_CORRECTION.md](../../docs/QR_WORKFLOW_CORRECTION.md) - Correct QR workflow
- [EIP712_CORRECTION.md](../../docs/EIP712_CORRECTION.md) - EIP-712 signing details
- [IMPLEMENTATION_PLAN.md](../../docs/IMPLEMENTATION_PLAN.md) - Overall implementation plan

---

## 🔄 Next Steps

1. Review and approve this overview
2. Detailed review of Milestone 1 (Foundation)
3. Set up development environment
4. Begin implementation

---

## 📞 Stakeholders & Responsibilities

### Development Team
- **Frontend Lead**: Web refactoring, UI components
- **Blockchain Engineer**: EIP-712 implementation, signature handling
- **QA Engineer**: Test planning, execution
- **UX Designer**: User flows, interface design

### External
- **Safe Team**: Consultation on compatibility
- **Hardware Wallet Vendors**: Integration support
- **Security Auditor**: Code review (optional but recommended)

---

**Status:** 📋 Planning Phase  
**Next Review:** After Milestone 1 completion  
**Last Updated:** January 2, 2026

