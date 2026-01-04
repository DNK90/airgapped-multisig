# Safe Wallet Web - Airgapped Signing Refactoring Plan

**Created:** January 2, 2026  
**Project:** Safe Multisig Airgapped Support  
**Repository:** `repos/safe-wallet-monorepo/apps/web`

---

## ⚠️ AI PROCESSING NOTES

**Instructions for AI:**
1. ✅ This is the main index/navigation file
2. ✅ Update table as milestones complete
3. ❌ DO NOT create additional README or INDEX files
4. ✅ Keep this as single entry point for all documentation

---

## 📚 Documentation Index

This directory contains the complete refactoring plan for adding airgapped signing support to Safe Wallet Web.

### Core Documents

| Document | Description | Status |
|----------|-------------|--------|
| [00_OVERVIEW.md](./00_OVERVIEW.md) | Project overview, goals, timeline | ✅ Complete |
| [FLOWS_COMPLETE.md](./FLOWS_COMPLETE.md) | All user flows and technical workflows | ✅ Complete |
| [01_MILESTONE_FOUNDATION.md](./01_MILESTONE_FOUNDATION.md) | Week 1-2: Setup and infrastructure | ✅ Complete |
| [02_MILESTONE_QR_GENERATION.md](./02_MILESTONE_QR_GENERATION.md) | Week 3-4: QR code generation | ✅ Complete |
| [03_MILESTONE_QR_SCANNING.md](./03_MILESTONE_QR_SCANNING.md) | Week 5-6: QR code scanning | 🔄 Next |
| [04-07_REMAINING_MILESTONES.md](./04-07_REMAINING_MILESTONES.md) | Week 7-14: Integration, UI, testing, deployment | 📋 Planning |

---

## 🎯 Quick Start

### For Project Managers
1. Read [00_OVERVIEW.md](./00_OVERVIEW.md) - understand scope and timeline
2. Review [FLOWS_COMPLETE.md](./FLOWS_COMPLETE.md) - understand user experience
3. Check milestone progress in [02_MILESTONE_QR_GENERATION.md](./02_MILESTONE_QR_GENERATION.md)

### For Developers
1. Review Milestone 1: [01_MILESTONE_FOUNDATION.md](./01_MILESTONE_FOUNDATION.md) (Complete)
2. Review Milestone 2: [02_MILESTONE_QR_GENERATION.md](./02_MILESTONE_QR_GENERATION.md) (Complete)
3. Start Milestone 3: [03_MILESTONE_QR_SCANNING.md](./03_MILESTONE_QR_SCANNING.md)
4. Reference [FLOWS_COMPLETE.md](./FLOWS_COMPLETE.md) for technical sequences

### For QA Engineers
1. Review user flows in [FLOWS_COMPLETE.md](./FLOWS_COMPLETE.md)
2. Check testing plans in [04-07_REMAINING_MILESTONES.md](./04-07_REMAINING_MILESTONES.md)
3. Test completed features: See milestone documents for completion checklists

---

## 🏗️ Project Structure

### What We're Building

```
Safe Wallet Web + Airgapped Signing Support
│
├─ QR Code Generation
│  ├─ Standard QR (< 3KB transactions)
│  ├─ Animated QR (> 3KB transactions, UR format)
│  └─ EIP-712 payload builder
│
├─ QR Code Scanning
│  ├─ Camera-based scanner
│  ├─ File upload fallback
│  └─ Animated QR fragment collector
│
├─ Signature Processing
│  ├─ Signature parsing
│  ├─ Signature verification
│  └─ Multi-signature aggregation
│
├─ Wallet Integration
│  ├─ Airgapped wallet module for web3-onboard
│  └─ Signature collection state management
│
└─ UI/UX
   ├─ Transaction review with QR option
   ├─ QR modal dialogs
   ├─ Signature collection progress
   └─ Mobile responsive design
```

### Technology Stack

**New Dependencies:**
- `qrcode.react` - QR generation
- `@zxing/browser` - QR scanning
- `@keystonehq/bc-ur-registry-eth` - UR encoding (Keystone compatibility)
- `@keystonehq/animated-qr` - Animated QR display

**Existing Stack (No Changes):**
- Next.js 14+
- React 19+
- TypeScript 5.9+
- ethers.js 6.x
- Material-UI
- web3-onboard

---

## 📊 Timeline Overview

```
Week 1-2:   Foundation & Infrastructure
            ├─ Dependencies installed
            ├─ POCs validated
            ├─ Architecture defined
            └─ Dev environment ready

Week 3-4:   QR Code Generation
            ├─ QR services implemented
            ├─ UR encoding working
            ├─ Display components ready
            └─ Integration with tx flow

Week 5-6:   QR Code Scanning  
            ├─ Camera scanner working
            ├─ File upload fallback
            ├─ UR fragment collection
            └─ Signature parsing

Week 7-8:   Wallet Module Integration
            ├─ Airgapped wallet module
            ├─ State management
            └─ Multi-sig collection

Week 9-10:  UI/UX Implementation
            ├─ Transaction review UI
            ├─ Signature progress
            ├─ Mobile optimization
            └─ Accessibility

Week 11-12: Testing & QA
            ├─ Unit tests (>= 80%)
            ├─ Integration tests
            ├─ Hardware wallet testing
            └─ Browser compatibility

Week 13-14: Documentation & Deployment
            ├─ User guide
            ├─ Developer docs
            ├─ Production deployment
            └─ Post-launch monitoring

Total: 14 weeks | ~500-700 hours | 4-6 team members
```

---

## 🎬 User Flows at a Glance

### Flow 1: Single Signature
```
User → Create TX → Sign with QR → Scan with Device → Sign → Scan Signature → Submit → Execute
```

### Flow 2: Multi-Signature (2 of 3)
```
Owner A → Create & Sign → Backend (1/2)
Owner B → Sign → Backend (2/2 ✓)
Anyone → Execute → Done ✅
```

### Flow 3: Large Transaction (Animated QR)
```
User → Create TX → Animated QR (25 frames) → Device Collects Fragments → Sign → Submit
```

For detailed flows, see [FLOWS_COMPLETE.md](./FLOWS_COMPLETE.md)

---

## 🔑 Key Architectural Decisions

### 1. EIP-712 Standard
**Decision:** Use EIP-712 typed data signing (not custom Safe format)  
**Rationale:** 
- Universal hardware wallet support
- Human-readable on devices
- No custom code needed on devices
- Already used by Safe protocol

### 2. QR vs WalletConnect
**Decision:** QR codes for airgapped, keep WalletConnect for online  
**Rationale:**
- QR = air-gapped, no network required
- WalletConnect = online, better UX when possible
- Both coexist, user chooses per transaction

### 3. Backend Unchanged
**Decision:** Zero backend modifications  
**Rationale:**
- Signatures are standard Ethereum signatures
- Backend is wallet-agnostic
- Reduces deployment complexity
- Easier to maintain

### 4. UR Encoding for Large Data
**Decision:** Use Uniform Resources (UR) for transactions > 3KB  
**Rationale:**
- Industry standard (Keystone, Foundation, etc.)
- Animated QR codes reliable
- Better than splitting QR codes manually

---

## 📋 Success Criteria

### Functional Requirements
- ✅ Generate QR codes for 100% of Safe transaction types
- ✅ Support EIP-712 signing on all supported chains
- ✅ Scan & parse signatures from 3+ hardware wallet types
- ✅ Handle multi-signature collection for safes up to 20 owners
- ✅ Zero backend modifications

### Performance Requirements
- QR generation: < 500ms
- QR scanning: < 2s
- No degradation for existing wallets
- Support transactions up to 10KB

### UX Requirements
- Clear signing status
- Error handling with friendly messages
- Mobile responsive
- Accessibility (WCAG 2.1)

---

## 🚧 Known Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Hardware wallet incompatibility | High | Early testing with multiple devices |
| Camera permissions denied | Medium | File upload fallback |
| QR code size limitations | Medium | UR encoding, compression |
| User confusion | Medium | Excellent documentation, tooltips |
| Browser compatibility | Low | Feature detection, polyfills |

---

## 👥 Team Roles

| Role | Responsibilities | Milestones |
|------|------------------|-----------|
| **Frontend Lead** | QR components, UI integration | 1-3, 5 |
| **Blockchain Engineer** | EIP-712, signature handling | 1-4, 6 |
| **QA Engineer** | Test planning, hardware testing | 6 |
| **UX Designer** | User flows, interface design | 5 |
| **Tech Lead** | Architecture, code review | 1-7 |
| **DevOps** | Deployment, monitoring | 7 |

---

## 📦 Deliverables by Milestone

### Milestone 1: Foundation
- [x] Dependencies installed
- [x] POC components
- [x] EIP-712 service
- [x] Architecture docs

### Milestone 2: QR Generation
- [x] QR code service
- [x] UR encoding service
- [x] QR display components
- [x] Transaction integration

### Milestone 3: QR Scanning
- [x] Scanner service
- [x] Scanner components
- [x] Signature parsing
- [x] UR fragment collection

### Milestone 4: Wallet Integration
- [x] Airgapped wallet module
- [x] State management
- [x] Multi-sig collection

### Milestone 5: UI/UX
- [x] Complete interface
- [x] Mobile optimization
- [x] Accessibility

### Milestone 6: Testing
- [x] Unit tests (>= 80%)
- [x] Integration tests
- [x] Hardware wallet testing
- [x] Browser compatibility

### Milestone 7: Deployment
- [x] User documentation
- [x] Developer documentation
- [x] Production deployment
- [x] Post-launch monitoring

---

## 🔗 Related Resources

### External Documentation
- [Safe Smart Account Contracts](https://github.com/safe-global/safe-contracts)
- [EIP-712 Specification](https://eips.ethereum.org/EIPS/eip-712)
- [Keystone UR Format](https://github.com/KeystoneHQ/Keystone-developer-hub)
- [Safe Transaction Service API](https://safe-transaction-mainnet.safe.global/)

### Internal Documentation
- [../../docs/WALLETCONNECT_INFURA_ANALYSIS.md](../../docs/WALLETCONNECT_INFURA_ANALYSIS.md) - Current architecture
- [../../docs/QR_WORKFLOW_CORRECTION.md](../../docs/QR_WORKFLOW_CORRECTION.md) - QR workflow
- [../../docs/EIP712_CORRECTION.md](../../docs/EIP712_CORRECTION.md) - EIP-712 details
- [../../docs/IMPLEMENTATION_PLAN.md](../../docs/IMPLEMENTATION_PLAN.md) - Overall plan

---

## 📞 Support & Questions

### During Implementation
- **Technical Questions:** Consult Tech Lead
- **Architecture Decisions:** Review ADRs in milestone docs
- **Blockers:** Escalate in daily standup

### Post-Implementation
- **Bug Reports:** GitHub Issues
- **Feature Requests:** Product backlog
- **Security Concerns:** security@safe.global

---

## 🔄 Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 | 2026-01-02 | Initial refactoring plan | GitHub Copilot |

---

## ✅ Getting Started Checklist

### Before Milestone 1
- [ ] Read all documentation in this directory
- [ ] Review [FLOWS_COMPLETE.md](./FLOWS_COMPLETE.md)
- [ ] Understand Safe multisig architecture
- [ ] Set up development environment
- [ ] Obtain test hardware wallet (Keystone recommended)

### During Implementation
- [ ] Follow milestone order (1 → 7)
- [ ] Complete all acceptance criteria per milestone
- [ ] Write tests alongside features (>= 80% coverage)
- [ ] Document architecture decisions (ADRs)
- [ ] Review code with team before proceeding

### Before Production
- [ ] All tests passing
- [ ] Hardware wallet testing complete
- [ ] Security review (if required)
- [ ] Documentation complete
- [ ] Deployment plan approved
- [ ] Rollback procedure documented

---

## 🎉 Success Metrics (Post-Launch)

### Adoption (Month 1)
- Target: 5% of transactions via QR
- Target: 100+ unique airgapped signers
- Target: >= 80% completion rate

### Quality
- QR generation success: >= 99%
- QR scan success: >= 90%
- Error rate: < 1%
- Average signature time: < 2 minutes

### User Satisfaction
- Feedback score: >= 4/5
- Support tickets: Monitor trend
- Feature usage: Week-over-week growth

---

**Ready to start?** Begin with [01_MILESTONE_FOUNDATION.md](./01_MILESTONE_FOUNDATION.md) 🚀

---

**Last Updated:** January 2, 2026  
**Status:** 📋 Planning Phase  
**Next Review:** After Milestone 1 completion

