# Safe Multisig Airgapped Project

> 📖 **[👉 USER MANUAL - Get Started Here](./USER_MANUAL.md)**  
> Complete guide for installation, setup, and testing the airgapped multisig workflow

---

## 🎯 Project Overview

**Objective:** Self-hosted Safe infrastructure with airgapped wallet support for Ethereum and EVM chains.

**Technology Stack:**
- **Frontend:** Next.js, React, TypeScript, Material-UI
- **Blockchain:** Ronin Network (Saigon Testnet for POC)
- **Smart Contracts:** Safe v1.4.1, Solidity
- **Signing:** EIP-712, Ronin Wallet / MetaMask
- **QR Codes:** qrcode.js, @zxing/library
- **Backend (Optional):** Django, NestJS, PostgreSQL, Redis
- **Infrastructure:** Docker Compose

---

## 📂 Project Structure

```
safe-multisig-airgapped-project/
├── USER_MANUAL.md              ← Start here!
├── README.md
├── plan/
│   ├── poc/                    ← Original POC milestones
│   └── refactor_web/          ← Web refactor milestones
├── repos/
│   ├── safe-wallet-monorepo/  ← Web UI (modified for airgapped)
│   ├── safe-smart-account/    ← Safe contracts
│   ├── safe-deployments/      ← Contract deployments
│   ├── safe-deployment/       ← Deployment scripts
│   ├── safe-transaction-service/
│   ├── safe-client-gateway/
│   ├── safe-config-service/
│   ├── safe-events-service/
│   └── safe-infrastructure/
└── docs/
    ├── IMPLEMENTATION_PLAN.md
    ├── EIP712_CORRECTION.md
    ├── AIRGAPPED_OPTIONS.md
    └── QR_WORKFLOW_CORRECTION.md
```

---

## 🎯 Requirements

### Core Requirements
1. ✅ Self-hosted Safe infrastructure
2. ✅ Airgapped wallet support via QR codes
3. ✅ EIP-712 standard signing
4. ✅ Multi-owner multisig (2-of-3, 3-of-5, etc.)
5. ✅ Support Ethereum + EVM chains

### Technical Requirements
1. ✅ No backend modifications (reuse 100%)
2. ✅ UI modifications for QR code generation/scanning
3. ✅ Use existing hardware wallets (Keystone, AirGap)
4. ✅ Docker Compose deployment
5. ✅ Production-ready configuration

---

## 🚀 Quick Start

**New to this project? Start here:**

1. **Read the [USER MANUAL](./USER_MANUAL.md)** - Complete step-by-step guide
2. **Prerequisites:**
   - Node.js v18+ or v20+
   - Yarn v1.22+
   - Ronin Wallet Extension
   - 3 Ronin testnet accounts

3. **Quick Test Workflow:**
   ```bash
   # Install & Run
   cd repos/safe-wallet-monorepo
   yarn install
   cd apps/web
   yarn dev
   
   # Open browser
   http://localhost:3000/airgapped-index
   ```

4. **Complete Tutorial:** Follow [USER_MANUAL.md](./USER_MANUAL.md) for:
   - Creating Safe wallet (3 owners, threshold 2)
   - Building transactions
   - Signing airgapped with QR codes
   - Collecting signatures
   - Executing transactions on Ronin Network

**👉 See [USER_MANUAL.md](./USER_MANUAL.md) for detailed instructions**

---

## 📋 Implementation Milestones

### Milestone 1: Infrastructure Setup
**Goal:** Deploy all backend services

**Duration:** 1 week

**Checklist:**
- [ ] Clone required repositories
- [ ] Configure environment variables
- [ ] Start Docker Compose services
- [ ] Verify all services running
- [ ] Test basic API endpoints

**Deliverables:**
- All 6 services running
- Health checks passing
- Basic Safe creation working

---

### Milestone 2: Backend Integration
**Goal:** Verify backend APIs ready for airgapped workflow

**Duration:** 3-5 days

**Checklist:**
- [ ] Test transaction proposal API
- [ ] Test signature submission API
- [ ] Test signature aggregation
- [ ] Verify EIP-712 support
- [ ] Test execution API

**Deliverables:**
- API documentation verified
- Test scripts created
- Backend confirmed working

---

### Milestone 3: UI QR Features
**Goal:** Add QR code generation and scanning to UI

**Duration:** 1 week

**Checklist:**
- [ ] Install QR dependencies
- [ ] Implement EIP-712 QR generation
- [ ] Implement signature QR scanning
- [ ] Create airgapped workflow wizard
- [ ] Integration testing

**Deliverables:**
- QR generation component
- QR scanning component
- Working end-to-end flow

---

### Milestone 4: Airgapped Testing
**Goal:** Test with actual airgapped devices

**Duration:** 3-5 days

**Checklist:**
- [ ] Setup Keystone wallet
- [ ] Test QR code scanning
- [ ] Verify signature generation
- [ ] Test signature import
- [ ] Full end-to-end test

**Deliverables:**
- Airgapped devices configured
- Complete flow tested
- Documentation updated

---

### Milestone 5: Production Deployment
**Goal:** Deploy to production environment

**Duration:** 1 week

**Checklist:**
- [ ] Production infrastructure setup
- [ ] SSL/TLS configuration
- [ ] Monitoring setup
- [ ] Backup configuration
- [ ] Security hardening
- [ ] User documentation

**Deliverables:**
- Production environment live
- Monitoring active
- Documentation complete
- Users trained

---

## 🔗 Project Repositories

### Core (Modified for Airgapped)
1. **safe-wallet-monorepo** - Web UI with airgapped signing features
   - Transaction builder with QR generation
   - QR scanner for transaction signing
   - Signature collector with on-chain verification
   - Create Safe interface for Ronin Network

### Smart Contracts
2. **safe-smart-account** - Safe contract source code
3. **safe-deployments** - Safe contract ABIs and addresses
4. **safe-deployment** - Custom deployment scripts
   - Deployed Safe contracts to Ronin Saigon Testnet
   - ProxyFactory, Singleton, FallbackHandler

### Backend Services (Optional)
5. **safe-transaction-service** - Transaction indexing & storage
6. **safe-client-gateway** - API gateway
7. **safe-config-service** - Chain configuration
8. **safe-events-service** - Webhooks & notifications
9. **safe-infrastructure** - Docker Compose setup

**Note:** For POC testing, only **safe-wallet-monorepo** is required. Backend services are optional for production deployment.

---

## 📚 Documentation

- **[USER_MANUAL.md](./USER_MANUAL.md)** - Complete step-by-step tutorial
- **IMPLEMENTATION_PLAN.md** - Complete technical guide
- **EIP712_CORRECTION.md** - Why EIP-712 is used
- **AIRGAPPED_OPTIONS.md** - Hardware wallet options
- **QR_WORKFLOW_CORRECTION.md** - QR workflow details

---

## ✅ Success Criteria

### Technical
- [x] Web UI running stable on localhost:3000
- [x] UI generates valid EIP-712 QR codes
- [x] Wallet signing (Ronin Wallet / MetaMask)
- [x] Signatures verified on-chain (checkNSignatures)
- [x] Transactions execute on Ronin Saigon Testnet

### Functional  
- [x] Create Safe (3 owners, threshold 2)
- [x] Build transaction (ETH transfer + contract interaction)
- [x] Sign with connected wallet (airgapped workflow)
- [x] Collect multiple signatures
- [x] Execute Safe transaction on-chain

### POC Complete
- [x] Complete workflow tested end-to-end
- [x] QR code generation & scanning (with manual fallback)
- [x] Signature verification (on-chain via checkNSignatures)
- [x] Safe contracts deployed to Ronin Saigon
- [x] User manual documentation complete

### Production Ready (Future)
- [ ] Backend services integrated
- [ ] 99.9% uptime SLA
- [ ] SSL/TLS configured
- [ ] Monitoring & alerting active
- [ ] Automated backups
- [ ] Multi-chain support

---

## 📞 Support

**Issues:** Create issues in respective repositories  
**Documentation:** See `docs/` folder  
**Community:** Safe Discord/Forum

---

**Last Updated:** January 2, 2026

