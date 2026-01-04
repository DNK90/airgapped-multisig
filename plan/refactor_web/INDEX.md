# Web Refactoring Plan - Quick Reference

**Created:** January 2, 2026  
**Location:** `/plan/refactor_web/`

---

## ⚠️ AI PROCESSING NOTES

**Instructions for AI:**
1. ✅ This is a quick reference/table of contents
2. ✅ Update file list and stats as needed
3. ❌ DO NOT create duplicate index files
4. ✅ Keep synchronized with README.md

---

## 📂 Files Created

| File | Lines | Description |
|------|-------|-------------|
| [README.md](./README.md) | 385 | **START HERE** - Complete guide and index |
| [00_OVERVIEW.md](./00_OVERVIEW.md) | 326 | Project overview, timeline, deliverables |
| [FLOWS_COMPLETE.md](./FLOWS_COMPLETE.md) | 813 | All user flows and technical workflows |
| [01_MILESTONE_FOUNDATION.md](./01_MILESTONE_FOUNDATION.md) | 1050 | Week 1-2: Setup, POCs, architecture (✅ COMPLETE) |
| [02_MILESTONE_QR_GENERATION.md](./02_MILESTONE_QR_GENERATION.md) | 268 | Week 3-4: QR code generation (✅ COMPLETE) |
| [03_MILESTONE_QR_SCANNING.md](./03_MILESTONE_QR_SCANNING.md) | 643 | Week 5-6: QR code scanning implementation |
| [04-07_REMAINING_MILESTONES.md](./04-07_REMAINING_MILESTONES.md) | 490 | Week 7-14: Integration, UI, testing, deployment |

**Total:** ~4,000+ lines of comprehensive planning documentation

---

## 🎯 What This Plan Covers

### Complete Refactoring Roadmap
- ✅ **7 Milestones** covering 14 weeks of development
- ✅ **8 User Flows** from simple to complex scenarios (including NEW manual transaction builder)
- ✅ **Technical Architecture** with code examples
- ✅ **Testing Strategy** including hardware wallet testing
- ✅ **Deployment Plan** with rollout strategy

### Key Features Being Added

0. **Manual Transaction Builder (NEW)** ⭐
   - Input recipient address manually
   - Input amount to send
   - Add contract ABI for function calls
   - Encode contract interactions with parameters
   - Support for complex structs/tuples

1. **QR Code Generation**
   - Standard QR for small transactions (< 3KB)
   - Animated QR for large transactions (> 3KB)
   - EIP-712 payload encoding
   - Keystone/Ledger compatibility

2. **QR Code Scanning**
   - Camera-based scanning
   - File upload fallback
   - Animated QR fragment collection
   - Signature parsing & verification

3. **Airgapped Wallet Support**
   - New wallet module for web3-onboard
   - Multi-signature collection workflow
   - State management for offline signing
   - Hybrid online/offline signing

4. **UI/UX Enhancements**
   - "Sign with QR Code" option
   - Manual transaction builder UI
   - Contract interaction with ABI input
   - Signature collection progress
   - Mobile-responsive design
   - Accessibility compliance

---

## 🚀 How to Use This Plan

### For Different Roles

#### 🎨 **UX/Product Managers**
1. Read: [FLOWS_COMPLETE.md](./FLOWS_COMPLETE.md)
   - Understand all 6 user flows
   - See UI mockups and interaction patterns
   - Review error handling scenarios

2. Read: [00_OVERVIEW.md](./00_OVERVIEW.md) Section "User Flows"
   - Quick overview of main use cases
   - Success metrics and KPIs

#### 👨‍💻 **Developers**
1. Start: [README.md](./README.md) - Get oriented
2. Next: [01_MILESTONE_FOUNDATION.md](./01_MILESTONE_FOUNDATION.md)
   - Install dependencies
   - Run POCs
   - Set up dev environment

3. Follow milestones 1 → 7 in order
4. Reference [FLOWS_COMPLETE.md](./FLOWS_COMPLETE.md) for technical sequences

#### 🧪 **QA Engineers**
1. Read: [FLOWS_COMPLETE.md](./FLOWS_COMPLETE.md)
   - All user scenarios
   - Error recovery flows
   - Edge cases

2. Read: [04-07_REMAINING_MILESTONES.md](./04-07_REMAINING_MILESTONES.md)
   - Testing matrix
   - Hardware wallet testing checklist
   - Browser compatibility requirements

#### 🏗️ **Architects/Tech Leads**
1. Read: [00_OVERVIEW.md](./00_OVERVIEW.md)
   - Architecture decisions
   - Technology stack
   - Risk assessment

2. Review: All milestone files
   - Implementation approach
   - Code organization
   - Integration points

---

## 📊 Project At-a-Glance

### Timeline
```
┌─────────────────────────────────────────────────────┐
│ Week 1-2:   Foundation & Setup          [Milestone 1]│
│ Week 3-4:   QR Generation               [Milestone 2]│
│ Week 5-6:   QR Scanning                 [Milestone 3]│
│ Week 7-8:   Wallet Integration          [Milestone 4]│
│ Week 9-10:  UI/UX Implementation        [Milestone 5]│
│ Week 11-12: Testing & QA                [Milestone 6]│
│ Week 13-14: Documentation & Deployment  [Milestone 7]│
└─────────────────────────────────────────────────────┘
Total: 14 weeks | 4-6 people | ~500-700 hours
```

### Tech Stack Changes
```
New Dependencies Added:
├─ qrcode.react           (QR generation)
├─ @zxing/browser         (QR scanning)
├─ @keystonehq/bc-ur-*    (UR encoding)
└─ @keystonehq/animated-qr (Animated QR)

Backend: NO CHANGES ✅
Infrastructure: NO CHANGES ✅
```

### Code Impact
```
New Feature Directory:
repos/safe-wallet-monorepo/apps/web/src/features/airgapped-signing/
├─ components/     (6 new components)
├─ hooks/          (4 new hooks)
├─ services/       (6 new services)
├─ types/          (4 type definition files)
└─ utils/          (3 utility modules)

Modified Files:
├─ apps/web/src/hooks/wallets/wallets.ts    (add airgapped module)
├─ apps/web/src/hooks/wallets/consts.ts     (add wallet key)
├─ apps/web/src/components/tx-flow/...      (add QR button)
└─ apps/web/package.json                     (new dependencies)

Total Estimated: ~3,000 new lines of code + tests
```

---

## 🎬 Quick Demo Scenarios

### Scenario 0: Manual Transaction Builder (NEW) ⭐
**Simple Transfer (2 minutes):**
```
1. User opens "Advanced" → "Manual Transaction"
2. Selects "Simple Transfer" mode
3. Inputs:
   - Recipient: 0x1234...
   - Amount: 2.5 ETH
4. Clicks "Create Transaction"
5. Reviews preview
6. Clicks "Generate QR Code"
7. Continues with normal QR signing flow
```

**Contract Interaction (4 minutes):**
```
1. User opens "Advanced" → "Manual Transaction"
2. Selects "Contract Interaction" mode
3. Inputs:
   - Contract Address: 0xA0b8... (USDC Token)
   - Paste ABI: [{"type":"function","name":"transfer"...}]
   - Select Function: "transfer"
   - Parameters:
     • recipient: 0x5678...
     • amount: 1000000 (1 USDC)
4. UI encodes function call automatically
5. Shows decoded preview
6. Clicks "Generate QR Code"
7. Scan with Keystone → Sign → Import signature
8. Done! ✅
```

### Scenario 1: Basic Usage (2 minutes)
```
1. User creates "Send 1 ETH" transaction
2. Clicks "Sign with QR Code"
3. Scans QR with Keystone
4. Reviews on device: "Send 1 ETH to 0x..."
5. Approves on device
6. Scans signature QR back
7. Clicks "Submit"
8. Done! ✅
```

### Scenario 2: Multi-Sig (5 minutes)
```
Day 1:
- Alice creates tx, signs via QR → (1/2)
  
Day 2:
- Bob opens Safe, sees pending tx
- Bob signs via QR → (2/2 ✓)
- Alice executes → Done! ✅
```

### Scenario 3: Hybrid (3 minutes)
```
- Owner A signs with MetaMask (online) → (1/2)
- Owner B signs with Keystone (QR) → (2/2 ✓)
- Execute → Done! ✅

Mix of online and airgapped works seamlessly!
```

---

## 📋 Pre-Implementation Checklist

### Before Starting Development
- [ ] Read [README.md](./README.md) completely
- [ ] Review all user flows in [FLOWS_COMPLETE.md](./FLOWS_COMPLETE.md)
- [ ] Understand Safe multisig architecture
- [ ] Have access to test hardware wallet (Keystone recommended)
- [ ] Team assigned to roles (see README)
- [ ] Stakeholder approval obtained

### Development Prerequisites
- [ ] Node.js 18+
- [ ] Yarn 4.x (Corepack enabled)
- [ ] Docker (for backend testing)
- [ ] Camera-enabled device (for QR testing)
- [ ] Safe Transaction Service running locally

### Hardware for Testing
- [ ] Keystone Pro or Essential (recommended)
- [ ] Ledger with QR add-on (optional)
- [ ] Mobile device with camera (for mobile testing)

---

## 🎯 Success Criteria Summary

### Must Achieve
- ✅ QR generation for 100% of Safe transaction types
- ✅ EIP-712 signing on all supported chains
- ✅ Support 3+ hardware wallet types
- ✅ Multi-sig collection up to 20 owners
- ✅ Zero backend modifications
- ✅ Test coverage >= 80%

### Performance Targets
- QR generation: < 500ms
- QR scanning: < 2s
- No performance degradation for existing features

### Post-Launch (Month 1)
- 5% adoption rate (QR signing)
- 100+ unique airgapped signers
- >= 80% completion rate
- User satisfaction >= 4/5

---

## 🔗 Related Documentation

### Within This Directory
- [README.md](./README.md) - Complete guide (START HERE)
- [00_OVERVIEW.md](./00_OVERVIEW.md) - High-level overview
- [FLOWS_COMPLETE.md](./FLOWS_COMPLETE.md) - All workflows
- Milestone files 01-07 - Implementation details

### Project Documentation
- [../../docs/WALLETCONNECT_INFURA_ANALYSIS.md](../../docs/WALLETCONNECT_INFURA_ANALYSIS.md)
- [../../docs/QR_WORKFLOW_CORRECTION.md](../../docs/QR_WORKFLOW_CORRECTION.md)
- [../../docs/EIP712_CORRECTION.md](../../docs/EIP712_CORRECTION.md)
- [../../docs/IMPLEMENTATION_PLAN.md](../../docs/IMPLEMENTATION_PLAN.md)

### External References
- [Safe Contracts](https://github.com/safe-global/safe-contracts)
- [EIP-712](https://eips.ethereum.org/EIPS/eip-712)
- [Keystone Developer Hub](https://github.com/KeystoneHQ/Keystone-developer-hub)

---

## 📞 Quick Contact Guide

| Question Type | Where to Look |
|--------------|---------------|
| "What are we building?" | [00_OVERVIEW.md](./00_OVERVIEW.md) |
| "How does it work for users?" | [FLOWS_COMPLETE.md](./FLOWS_COMPLETE.md) |
| "What do I implement first?" | [01_MILESTONE_FOUNDATION.md](./01_MILESTONE_FOUNDATION.md) |
| "What libraries do we use?" | [README.md](./README.md) - Tech Stack section |
| "How do we test this?" | [04-07_REMAINING_MILESTONES.md](./04-07_REMAINING_MILESTONES.md) - Milestone 6 |
| "When do we launch?" | [04-07_REMAINING_MILESTONES.md](./04-07_REMAINING_MILESTONES.md) - Milestone 7 |

---

## 🎉 Let's Build!

This plan provides everything needed to successfully add airgapped signing support to Safe Wallet Web:

✅ **Complete**: 7 milestones, 6 flows, full architecture  
✅ **Detailed**: Code examples, UI mockups, technical sequences  
✅ **Practical**: Actionable tasks, acceptance criteria, checklists  
✅ **Tested**: Testing strategy, QA plans, hardware testing  
✅ **Documented**: User guides, API docs, troubleshooting  

**Ready to start?**  
👉 Open [README.md](./README.md) and begin with Milestone 1!

---

**Created:** January 2, 2026  
**Version:** 1.0  
**Status:** 📋 Ready for Implementation

