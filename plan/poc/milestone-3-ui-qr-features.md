# Milestone 3: UI QR Features Implementation

**Goal:** Add EIP-712 QR code generation and signature scanning to Safe UI

**Duration:** 1 week

**Status:** 🔲 Not Started

**Prerequisites:** Milestones 1 & 2 completed

---

## 📋 Overview

Implement QR code features in Safe Wallet UI to support airgapped signing workflow. This includes generating EIP-712 transaction QR codes and scanning signature QR codes.

---

## ✅ Checklist

### Phase 1: Development Environment Setup

- [ ] **Setup UI development environment**
  ```bash
  cd repos/safe-wallet-monorepo
  pnpm install
  ```

- [ ] **Install QR code dependencies**
  ```bash
  pnpm add qrcode @ethersproject/hash @zxing/library qr-scanner
  ```

- [ ] **Verify dependencies installed**
  ```bash
  cat package.json | grep -A 5 "dependencies"
  ```

- [ ] **Start development server**
  ```bash
  pnpm dev
  # Should start on http://localhost:3000
  ```

---

### Phase 2: EIP-712 QR Generation Component

- [ ] **Create QR generation component**
  ```typescript
  // File: apps/web/src/components/tx/AirgappedSign/GenerateQR.tsx
  ```

- [ ] **Implement EIP-712 data structure creation**
  - [ ] Define SafeTx types
  - [ ] Create domain object (chainId: 2021 for Ronin Saigon)
  - [ ] Build message from transaction data

- [ ] **Implement QR code generation**
  - [ ] Use qrcode library
  - [ ] Set error correction level: H
  - [ ] Set size: 512x512
  - [ ] Output as data URL

- [ ] **Create QR display modal**
  - [ ] Show QR code image
  - [ ] Display instructions
  - [ ] Add copy button (copy JSON)
  - [ ] Add download button

- [ ] **Add to SignTransaction component**
  - [ ] Add "Sign with Airgapped Device" button
  - [ ] Wire up to QR modal
  - [ ] Test button visibility

---

### Phase 3: Signature QR Scanning Component

- [ ] **Create QR scanner component**
  ```typescript
  // File: apps/web/src/components/tx/AirgappedSign/ScanSignature.tsx
  ```

- [ ] **Implement camera access**
  - [ ] Request camera permissions
  - [ ] List available cameras
  - [ ] Select rear camera (if mobile)

- [ ] **Implement QR code scanning**
  - [ ] Use @zxing/library
  - [ ] Decode QR code
  - [ ] Parse JSON data
  - [ ] Validate signature format

- [ ] **Create scanner modal**
  - [ ] Show camera preview
  - [ ] Display scanning status
  - [ ] Show success/error messages
  - [ ] Add manual input option

- [ ] **Integrate signature submission**
  - [ ] Call Transaction Service API
  - [ ] Handle success response
  - [ ] Handle error cases
  - [ ] Update UI state

---

### Phase 4: API Integration

- [ ] **Create API service functions**
  ```typescript
  // File: apps/web/src/services/tx/airgappedSigning.ts
  
  export async function submitSignature(
    chainId: string,
    safeTxHash: string,
    signature: string
  ): Promise<void>
  ```

- [ ] **Implement error handling**
  - [ ] Network errors
  - [ ] Invalid signature errors
  - [ ] Duplicate signature errors
  - [ ] Timeout handling

- [ ] **Add loading states**
  - [ ] Submitting signature spinner
  - [ ] Success notification
  - [ ] Error notification

---

### Phase 5: Workflow Wizard (Optional)

- [ ] **Create airgapped workflow wizard**
  ```typescript
  // File: apps/web/src/components/tx/AirgappedFlow/Wizard.tsx
  ```

- [ ] **Implement stepper UI**
  - [ ] Step 1: Export Transaction
  - [ ] Step 2: Sign on Airgapped Device (instructions)
  - [ ] Step 3: Import Signature
  - [ ] Step 4: Complete

- [ ] **Add navigation**
  - [ ] Next/Previous buttons
  - [ ] Step indicators
  - [ ] Can skip back to any step

- [ ] **Integrate with existing flow**
  - [ ] Add to transaction details page
  - [ ] Show when transaction is pending
  - [ ] Hide when threshold met

---

### Phase 6: UI/UX Improvements

- [ ] **Add helpful instructions**
  - [ ] What is airgapped signing
  - [ ] Step-by-step guide
  - [ ] Troubleshooting tips
  - [ ] Link to documentation

- [ ] **Improve error messages**
  - [ ] User-friendly language
  - [ ] Specific error cases
  - [ ] Actionable solutions

- [ ] **Add loading indicators**
  - [ ] Generating QR spinner
  - [ ] Scanning QR spinner
  - [ ] Submitting signature spinner

- [ ] **Mobile responsive design**
  - [ ] Test on mobile devices
  - [ ] Adjust QR size for screens
  - [ ] Camera works on mobile

---

### Phase 7: Testing

- [ ] **Unit tests**
  - [ ] Test EIP-712 data generation
  - [ ] Test QR code generation
  - [ ] Test signature parsing
  - [ ] Test API calls

- [ ] **Component tests**
  - [ ] Test QR modal rendering
  - [ ] Test scanner modal rendering
  - [ ] Test button interactions
  - [ ] Test error states

- [ ] **Integration tests**
  - [ ] Test complete QR flow
  - [ ] Test signature submission
  - [ ] Test UI updates after submission

- [ ] **E2E tests (manual)**
  - [ ] Create transaction
  - [ ] Generate QR code
  - [ ] Scan with phone camera (test)
  - [ ] Import signature QR (simulated)
  - [ ] Verify signature submitted

---

### Phase 8: Code Review & Refinement

- [ ] **Code review**
  - [ ] Follow project code style
  - [ ] Add TypeScript types
  - [ ] Add comments where needed
  - [ ] Remove console.logs

- [ ] **Performance optimization**
  - [ ] Lazy load QR libraries
  - [ ] Optimize component re-renders
  - [ ] Minimize bundle size

- [ ] **Accessibility**
  - [ ] Add ARIA labels
  - [ ] Keyboard navigation
  - [ ] Screen reader support

---

### Phase 9: Documentation

- [ ] **Create component documentation**
  - [ ] Props documentation
  - [ ] Usage examples
  - [ ] Integration guide

- [ ] **Update user documentation**
  - [ ] How to use airgapped signing
  - [ ] Screenshots/GIFs
  - [ ] Troubleshooting section

- [ ] **Create developer guide**
  - [ ] Architecture overview
  - [ ] Component structure
  - [ ] API integration details

---

### Phase 10: Build & Deploy

- [ ] **Build production version**
  ```bash
  pnpm build
  ```

- [ ] **Test production build**
  ```bash
  pnpm start
  # Test all features in production mode
  ```

- [ ] **Create pull request**
  - [ ] Clear description
  - [ ] Screenshots/videos
  - [ ] Link to documentation

---

## 📊 Verification Checklist

- [ ] QR code generation works
- [ ] QR code contains valid EIP-712 data
- [ ] QR code scannable by test apps
- [ ] Signature scanner works
- [ ] Camera permissions handled
- [ ] Signature submission works
- [ ] Error handling works
- [ ] UI responsive on mobile
- [ ] No console errors
- [ ] Performance acceptable

---

## 🎯 Success Criteria

- ✅ Generate EIP-712 QR code button visible
- ✅ QR code displays transaction details
- ✅ QR code scannable (verified with test app)
- ✅ Signature scanner opens camera
- ✅ Can parse signature QR code
- ✅ Signature submits to Transaction Service
- ✅ UI updates after signature submitted
- ✅ Works on desktop and mobile

---

## 📝 Deliverables

- [ ] **UI Components**
  - GenerateQR component
  - ScanSignature component
  - Workflow wizard (optional)

- [ ] **API Integration**
  - submitSignature function
  - Error handling

- [ ] **Tests**
  - Unit tests
  - Component tests
  - E2E test scenarios

- [ ] **Documentation**
  - User guide
  - Developer guide
  - Component docs

---

## ⏭️ Next Steps

Once this milestone is complete, proceed to:
**Milestone 4: Airgapped Device Testing**

---

## 📚 References

- [qrcode library](https://www.npmjs.com/package/qrcode)
- [@zxing/library](https://www.npmjs.com/package/@zxing/library)
- [EIP-712 Specification](https://eips.ethereum.org/EIPS/eip-712)

---

**Status Updated:** `__________`  
**Completed By:** `__________`

