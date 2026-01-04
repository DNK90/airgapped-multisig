# Milestone 4-7: Wallet Integration, UI/UX, Testing & Deployment

---

## ⚠️ AI PROCESSING NOTES

**Instructions for AI:**
1. ✅ Update progress in THIS file only - mark tasks with [x]
2. ❌ DO NOT create separate summary/validation/architecture files
3. ✅ Add implementation notes inline under each task
4. ✅ Move guides to `/docs/` folder, not here

---

## Milestone 4: Wallet Module Integration (Weeks 7-8)

### Objectives
- Create airgapped wallet module for web3-onboard
- Implement signature collection workflow
- Multi-signature state management
- Session persistence

### Key Deliverables
1. **Airgapped Wallet Module** (`src/services/airgapped-wallet-module/`)
   - Module registration with web3-onboard
   - QR-based signing flow
   - Icon and branding

2. **Signature Collection Hook** (`useSignatureCollection.ts`)
   - Track signatures for multi-sig Safe
   - Submit to backend when threshold met
   - Real-time sync with other owners

3. **State Management**
   - Redux/Zustand slices for airgapped state
   - Pending signatures persistence
   - Session management

### Integration Points
```typescript
// apps/web/src/hooks/wallets/wallets.ts
const WALLET_MODULES = {
  // ...existing wallets...
  [WALLET_KEYS.AIRGAPPED]: () => airgappedWalletModule(),
}

// apps/web/src/hooks/wallets/consts.ts
export enum WALLET_KEYS {
  // ...existing...
  AIRGAPPED = 'airgapped',
}
```

---

## Milestone 5: UI/UX Implementation (Weeks 9-10)

### Objectives
- Complete transaction review UI
- Signature collection progress display
- Mobile-responsive design
- Accessibility compliance

### Key Deliverables
1. **Transaction Review Enhancement**
   - Side-by-side: "Sign with Wallet" vs "Sign with QR"
   - Transaction details with QR export button
   - Preview before QR generation

2. **Signature Collection Dashboard**
   ```
   Transaction: Send 1 ETH to 0x1234...
   Threshold: 2 of 3
   
   ✅ Owner A: Signed (via QR)
   ⏳ Owner B: Pending
   ⏳ Owner C: Pending
   
   [Scan Signature QR] [View Transaction QR]
   ```

3. **Pending Transactions View**
   - Filter by "Awaiting My Signature"
   - "Sign with QR" button on each pending tx
   - Signature count badges

4. **Mobile Optimization**
   - Touch-friendly QR scanner
   - Fullscreen QR display on mobile
   - Camera permission prompts

### Design System Integration
- Use existing Safe UI components
- Material-UI theme compliance
- Safe brand colors and typography

---

## Milestone 6: Testing & Quality Assurance (Weeks 11-12)

### Objectives
- Comprehensive test coverage
- Hardware wallet testing
- Browser compatibility
- Performance optimization

### Testing Matrix

#### Unit Tests (Target: >= 80% coverage)
```typescript
// Services
- QRCodeService ✓
- UREncodingService ✓
- EIP712Service ✓
- SignatureService ✓
- QRScannerService ✓
- URCollectorService ✓

// Components
- QRCodeDisplay ✓
- AnimatedQRDisplay ✓
- QRCodeScanner ✓
- AnimatedQRScanner ✓
- SignatureCollector ✓

// Hooks
- useQRCodeGeneration ✓
- useQRCodeScanning ✓
- useSignatureCollection ✓
- useAirgappedSigning ✓
```

#### Integration Tests
```typescript
describe('Airgapped Signing E2E', () => {
  it('should complete single-signature flow', async () => {
    // 1. Create transaction
    // 2. Generate QR code
    // 3. Mock device scan & sign
    // 4. Import signature via QR
    // 5. Submit signature
    // 6. Verify backend received signature
  })

  it('should complete multi-signature flow (2 of 3)', async () => {
    // 1. Owner A creates & signs
    // 2. Owner B signs via QR
    // 3. Threshold reached
    // 4. Execute transaction
  })
})
```

#### Hardware Wallet Testing

**Keystone Pro**
- [ ] Standard transaction signing
- [ ] Large transaction (animated QR)
- [ ] Multi-signature flow
- [ ] ERC-20 token transfers
- [ ] Contract interactions

**Ledger with QR add-on**
- [ ] Basic signing
- [ ] Safe app integration
- [ ] Multi-signature

**Manual Testing Checklist**
- [ ] Chrome (desktop)
- [ ] Firefox (desktop)
- [ ] Safari (desktop & iOS)
- [ ] Edge
- [ ] Chrome (Android)
- [ ] Mobile browsers (various)

#### Performance Testing
```typescript
// QR Generation Performance
- Small transaction (< 1KB): < 100ms
- Medium transaction (1-2KB): < 300ms
- Large transaction (> 2KB, UR): < 500ms

// QR Scanning Performance
- Camera initialization: < 2s
- QR detection: < 2s
- Signature parsing: < 100ms

// Bundle Size Impact
- Total increase: < 250KB gzipped
- Lazy loading enabled
- Code splitting optimized
```

---

## Milestone 7: Documentation & Deployment (Weeks 13-14)

### Objectives
- Complete user documentation
- Developer documentation
- Deployment preparation
- Production rollout

### Deliverables

#### 1. User Documentation

**User Guide** (`docs/user-guide/airgapped-signing.md`)
```markdown
# How to Sign Transactions with Airgapped Devices

## Supported Devices
- Keystone Pro/Essential
- Ledger with QR add-on
- AirGap Vault
- Any device supporting EIP-712 QR signing

## Step-by-Step Guide

### Single Signature
1. Create your transaction in Safe Wallet
2. Click "Sign with QR Code"
3. Scan the QR code with your airgapped device
4. Verify transaction details on your device
5. Confirm to sign
6. Scan the signature QR back into Safe Wallet
7. Done! Your signature is submitted

### Multi-Signature (Example: 2 of 3)
[... detailed steps ...]

## Troubleshooting
- Camera not working?
- QR code won't scan?
- Signature invalid?
[... solutions ...]
```

**FAQ** (`docs/faq/airgapped-signing-faq.md`)
- What hardware wallets are supported?
- Do I need internet on my signing device?
- Is my private key exposed?
- What if I lose a signature?

#### 2. Developer Documentation

**API Documentation** (`docs/api/airgapped-signing-api.md`)
```typescript
// QRCodeService API
QRCodeService.generateTransactionQR(payload, options)
QRCodeService.needsAnimatedQR(payload)
QRCodeService.getOptimalErrorLevel(size)

// UREncodingService API
UREncodingService.encodeTransaction(payload, options)
UREncodingService.calculateFragmentCount(payload)

// SignatureService API
SignatureService.parseSignature(signature, eip712Data)
SignatureService.verifySignature(parsed, expected)
```

**Integration Guide** (`docs/dev/integrating-airgapped-signing.md`)
```markdown
# Integrating Airgapped Signing

## Adding QR Export to Your Feature

\```typescript
import { useQRCodeGeneration } from '@/features/airgapped-signing'

const MyComponent = () => {
  const { generateQRPayload, needsAnimated } = useQRCodeGeneration()
  
  const handleExportQR = async () => {
    const payload = await generateQRPayload(safeTx)
    // Display QR...
  }
}
\```

## Custom QR Display
[... examples ...]
```

**Architecture Documentation** (`docs/architecture/airgapped-signing-architecture.md`)
- Component diagram
- Sequence diagrams
- Data flow diagrams
- Security model

#### 3. Deployment Preparation

**Configuration**
```bash
# .env.production
NEXT_PUBLIC_AIRGAPPED_SIGNING_ENABLED=true
NEXT_PUBLIC_QR_MAX_SIZE=3000
NEXT_PUBLIC_UR_FRAGMENT_SIZE=200
```

**Feature Flags** (if using feature flag system)
```typescript
export const FEATURE_FLAGS = {
  AIRGAPPED_SIGNING: true,
  ANIMATED_QR: true,
  MULTIPLE_CAMERA_SUPPORT: true,
}
```

**Rollout Plan**
1. **Beta Release** (Week 13)
   - Deploy to staging environment
   - Internal testing with team
   - Selected beta users with Keystone devices

2. **Gradual Rollout** (Week 14)
   - 10% of users (Day 1-2)
   - 50% of users (Day 3-4)
   - 100% of users (Day 5+)
   - Monitor error rates, performance

3. **Post-Launch Monitoring**
   - QR generation success rate
   - Scan success rate
   - User completion rate
   - Error tracking (Sentry)

**Deployment Checklist**
- [ ] All tests passing
- [ ] Security audit complete (if required)
- [ ] Performance benchmarks met
- [ ] Documentation published
- [ ] Support team trained
- [ ] Rollback plan prepared
- [ ] Monitoring dashboards configured
- [ ] Analytics events configured

#### 4. Release Notes

**Version X.X.0 - Airgapped Signing Support**
```markdown
## New Features
🎉 **Airgapped Signing via QR Codes**
- Sign transactions with hardware wallets using QR codes
- Support for Keystone, Ledger, and compatible devices
- No internet required on signing device

## What's Changed
- Added "Sign with QR Code" option in transaction review
- QR code scanner for importing signatures
- Animated QR codes for large transactions
- Multi-signature collection via QR codes

## Supported Devices
- Keystone Pro/Essential
- Ledger with QR add-on
- AirGap Vault
- Any EIP-712 compatible airgapped device

## How to Use
1. Create transaction in Safe Wallet
2. Click "Sign with QR Code"
3. Scan with your airgapped device
4. Sign on device
5. Scan signature back into Safe Wallet

For detailed guide, see: [User Guide](link)
```

#### 5. Marketing & Communication

**Blog Post** (for Safe blog)
- Announcement of airgapped signing feature
- Benefits of airgapped security
- Tutorial with screenshots
- Video demonstration

**Social Media**
- Twitter announcement
- Demo video
- User testimonials

**Support Channels**
- Update support documentation
- Train support team
- Prepare canned responses for common issues

---

## Summary Timeline

| Week | Milestone | Key Deliverables | Status |
|------|-----------|------------------|--------|
| 1-2 | Foundation | Env setup, POCs, specs | 📋 Planning |
| 3-4 | QR Generation | QR services, components | 📋 Planning |
| 5-6 | QR Scanning | Scanner services, components | 📋 Planning |
| 7-8 | Wallet Integration | Airgapped wallet module | 📋 Planning |
| 9-10 | UI/UX | Complete interface | 📋 Planning |
| 11-12 | Testing | Full QA, hardware tests | 📋 Planning |
| 13-14 | Deployment | Docs, rollout, launch | 📋 Planning |

**Total Duration:** 14 weeks  
**Team Size:** 4-6 people  
**Estimated Effort:** ~500-700 hours

---

## Risk Management

### High-Risk Items
1. **Hardware Wallet Compatibility**
   - Risk: Some devices may not support our QR format
   - Mitigation: Early testing with multiple devices, fallback to standard signing

2. **Camera Permissions**
   - Risk: Users may deny camera access
   - Mitigation: Clear instructions, file upload fallback

3. **QR Code Size Limitations**
   - Risk: Very large transactions may exceed QR capacity
   - Mitigation: UR encoding, compression, warn users

### Medium-Risk Items
1. **Browser Compatibility**
   - Risk: Camera API not available in all browsers
   - Mitigation: Feature detection, graceful degradation

2. **Mobile Performance**
   - Risk: QR generation/scanning slow on mobile
   - Mitigation: Optimization, progress indicators

3. **User Adoption**
   - Risk: Users may not understand airgapped signing
   - Mitigation: Excellent documentation, tutorials, tooltips

---

## Success Metrics (Post-Launch)

### Adoption Metrics
- % of transactions signed via QR (target: 5% in month 1)
- Number of unique airgapped signers (target: 100+ in month 1)
- Completion rate for QR signing flow (target: >= 80%)

### Quality Metrics
- QR generation success rate (target: >= 99%)
- QR scan success rate (target: >= 90%)
- Error rate (target: < 1%)
- Average time to complete signature (target: < 2 minutes)

### User Satisfaction
- User feedback score (target: >= 4/5)
- Support ticket volume (monitor trend)
- Feature usage growth (week-over-week)

---

## Appendix: Code Organization

### Final Directory Structure
```
repos/safe-wallet-monorepo/apps/web/src/features/airgapped-signing/
├── components/
│   ├── QRCodeDisplay/
│   ├── AnimatedQRDisplay/
│   ├── QRCodeScanner/
│   ├── AnimatedQRScanner/
│   ├── SignatureCollector/
│   └── TransactionQRExport/
├── hooks/
│   ├── useQRCodeGeneration.ts
│   ├── useQRCodeScanning.ts
│   ├── useSignatureCollection.ts
│   └── useAirgappedSigning.ts
├── services/
│   ├── qrCodeService.ts
│   ├── urEncodingService.ts
│   ├── eip712Service.ts
│   ├── signatureService.ts
│   ├── qrScannerService.ts
│   └── urCollectorService.ts
├── types/
│   ├── qrData.ts
│   ├── signatures.ts
│   ├── eip712.ts
│   └── airgappedWallet.ts
├── utils/
│   ├── qrCodeUtils.ts
│   ├── eip712Utils.ts
│   └── validationUtils.ts
├── constants.ts
├── index.ts
└── README.md
```

---

**Document Version:** 1.0  
**Last Updated:** January 2, 2026  
**Next Review:** After Milestone 3 completion

