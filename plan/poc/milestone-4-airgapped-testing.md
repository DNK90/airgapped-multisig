# Milestone 4: Airgapped Device Testing

**Goal:** Test complete workflow with actual airgapped hardware wallets

**Duration:** 3-5 days

**Status:** 🔲 Not Started

**Prerequisites:** Milestones 1, 2, 3 completed

---

## 📋 Overview

Test the complete airgapped signing workflow using real hardware wallets (Keystone, AirGap Vault, or Safe CLI) to ensure end-to-end functionality.

---

## ✅ Checklist

### Phase 1: Hardware Wallet Setup

#### Option A: Keystone Wallet

- [ ] **Purchase Keystone wallet**
  - [ ] Order from https://keyst.one/
  - [ ] Choose model (Essential/Pro/Ultimate)

- [ ] **Initialize Keystone**
  - [ ] Unbox and power on
  - [ ] Create new wallet
  - [ ] Write down seed phrase (24 words)
  - [ ] Store seed phrase securely (2+ locations)
  - [ ] Set PIN code
  - [ ] Update firmware

- [ ] **Generate Ethereum account**
  - [ ] Derive ETH account
  - [ ] Note public address
  - [ ] Export public key via QR

- [ ] **Verify EIP-712 support**
  - [ ] Check firmware version (should support EIP-712)
  - [ ] Test signing capability

#### Option B: AirGap Vault (FREE)

- [ ] **Prepare airgapped smartphone**
  - [ ] Factory reset old Android/iOS device
  - [ ] **DO NOT** connect to WiFi/cellular/Bluetooth
  - [ ] Enable airplane mode permanently

- [ ] **Install AirGap Vault**
  - [ ] Download APK/IPA on online device
  - [ ] Transfer via QR or trusted computer
  - [ ] Install on airgapped device
  - [ ] Verify app hash

- [ ] **Generate wallet**
  - [ ] Create new wallet in AirGap Vault
  - [ ] Write down seed phrase
  - [ ] Store securely
  - [ ] Derive Ethereum account

- [ ] **Install AirGap Wallet (online device)**
  - [ ] Install on online phone/computer
  - [ ] Sync with Vault via QR
  - [ ] Verify connection

#### Option C: Safe CLI

- [ ] **Setup offline computer**
  - [ ] Use dedicated laptop
  - [ ] Disconnect from network
  - [ ] Disable WiFi/Bluetooth

- [ ] **Install Safe CLI offline**
  ```bash
  # On online computer
  pip download safe-cli -d safe-cli-offline/
  
  # Transfer to USB
  # On offline computer
  pip install --no-index --find-links=safe-cli-offline/ safe-cli
  ```

- [ ] **Create/import private key**
  - [ ] Generate new key or import existing
  - [ ] Store securely
  - [ ] Never expose to network

---

### Phase 2: Safe Creation with Airgapped Owner

- [ ] **Create Safe with airgapped address as owner**
  - [ ] Use UI to create Safe
  - [ ] Add airgapped device address as owner
  - [ ] Add 1-2 test addresses as co-owners
  - [ ] Set threshold (e.g., 2 of 3)
  - [ ] Deploy Safe to Ronin Saigon testnet (Chain ID: 2021)

- [ ] **Verify Safe deployed**
  ```bash
  curl http://localhost:8000/api/v1/safes/{SAFE_ADDRESS}/
  ```

- [ ] **Document Safe details**
  - [ ] Safe address: `__________`
  - [ ] Owners: `__________`
  - [ ] Threshold: `__________`
  - [ ] Network: Ronin Saigon Testnet (2021)

---

### Phase 3: Transaction Proposal

- [ ] **Create test transaction**
  - [ ] Send 0.01 RON to test address (Ronin Saigon testnet)
  - [ ] Via Safe UI
  - [ ] Propose transaction

- [ ] **Verify transaction pending**
  - [ ] Check UI shows pending
  - [ ] Check Transaction Service has it
  - [ ] Note safeTxHash: `__________`

---

### Phase 4: QR Code Generation Test

- [ ] **Generate EIP-712 QR code**
  - [ ] Click "Sign with Airgapped Device"
  - [ ] QR code modal appears
  - [ ] QR code displayed clearly

- [ ] **Verify QR code data**
  - [ ] Scan with test QR reader app
  - [ ] Verify JSON contains EIP-712 data
  - [ ] Check all transaction fields present
  - [ ] Verify domain (chainId, verifyingContract)

- [ ] **Take screenshot of QR code**
  - [ ] Save for documentation
  - [ ] Verify quality sufficient for scanning

---

### Phase 5: Airgapped Signing Test

#### Using Keystone:

- [ ] **Scan transaction QR with Keystone**
  - [ ] Open Keystone camera
  - [ ] Scan QR from computer screen
  - [ ] Verify scan successful

- [ ] **Review transaction on Keystone**
  - [ ] Check "Sign Typed Data" screen
  - [ ] Verify transaction details:
    - [ ] To address matches
    - [ ] Value matches (0.01 RON)
    - [ ] Chain ID correct (2021 - Ronin Saigon)
    - [ ] Safe address correct

- [ ] **Sign transaction**
  - [ ] Confirm on Keystone
  - [ ] Enter PIN if required
  - [ ] Wait for signature generation

- [ ] **Display signature QR**
  - [ ] Keystone shows signature QR
  - [ ] QR displays on screen
  - [ ] Take photo for documentation

#### Using AirGap Vault:

- [ ] **Scan transaction QR**
  - [ ] Open AirGap Vault
  - [ ] Use camera to scan QR
  - [ ] Verify transaction imported

- [ ] **Review and sign**
  - [ ] Review transaction details
  - [ ] Confirm signing
  - [ ] Signature generated

- [ ] **Display signature QR**
  - [ ] AirGap displays signature QR
  - [ ] Ready to scan with online device

#### Using Safe CLI:

- [ ] **Export transaction to file**
  - [ ] Download transaction JSON
  - [ ] Transfer to USB

- [ ] **Import on offline computer**
  ```bash
  safe-cli --offline
  > load_tx /media/usb/transaction.json
  > show_tx
  ```

- [ ] **Review and sign**
  ```bash
  > load_cli_owners /path/to/key.txt
  > sign_tx
  ```

- [ ] **Export signature**
  ```bash
  > export_signature /media/usb/signature.json
  ```

- [ ] **Transfer back to online**
  - [ ] Copy signature.json to USB
  - [ ] Transfer to online computer

---

### Phase 6: Signature Import Test

- [ ] **Import signature via QR**
  - [ ] Click "Import Signature"
  - [ ] Scanner modal opens
  - [ ] Camera activates
  - [ ] Scan signature QR from Keystone/AirGap

- [ ] **Verify signature parsed**
  - [ ] No errors during scan
  - [ ] Signature extracted
  - [ ] Signer address detected

- [ ] **Submit signature**
  - [ ] Automatic submission to Transaction Service
  - [ ] Success notification appears
  - [ ] UI updates confirmation count

- [ ] **Verify signature in Transaction Service**
  ```bash
  curl http://localhost:8000/api/v1/multisig-transactions/{SAFE_TX_HASH}/
  # Check confirmations array
  ```

---

### Phase 7: Multi-Signature Flow Test

- [ ] **Sign with second owner**
  - [ ] Use test wallet (MetaMask)
  - [ ] Sign transaction normally
  - [ ] Or repeat airgapped process with second device

- [ ] **Verify threshold met**
  - [ ] Check confirmations: 2 of 3
  - [ ] UI shows "Ready to Execute"
  - [ ] Execute button enabled

---

### Phase 8: Transaction Execution Test

- [ ] **Execute transaction**
  - [ ] Click "Execute" button
  - [ ] Sign with MetaMask (pays gas)
  - [ ] Transaction broadcast to network

- [ ] **Monitor execution**
  - [ ] Check transaction in block explorer
  - [ ] Wait for confirmations
  - [ ] Verify transaction success

- [ ] **Verify on-chain**
  - [ ] Recipient received RON
  - [ ] Safe balance decreased
  - [ ] Safe nonce incremented
  - [ ] Verify on Ronin Saigon explorer: https://saigon-explorer.roninchain.com

---

### Phase 9: Error Case Testing

- [ ] **Test QR scanning failures**
  - [ ] Poor lighting conditions
  - [ ] Blurry QR code
  - [ ] Wrong QR code (not signature)
  - [ ] Verify error messages helpful

- [ ] **Test invalid signature**
  - [ ] Manually create invalid signature
  - [ ] Try to submit
  - [ ] Verify rejection with clear error

- [ ] **Test network issues**
  - [ ] Disconnect network during submission
  - [ ] Verify retry mechanism
  - [ ] Check error handling

---

### Phase 10: Documentation & Refinement

- [ ] **Document complete workflow**
  - [ ] Step-by-step with screenshots
  - [ ] Common issues encountered
  - [ ] Solutions/workarounds

- [ ] **Create video walkthrough**
  - [ ] Screen recording of full flow
  - [ ] Narration explaining steps
  - [ ] Show actual hardware wallet

- [ ] **User feedback**
  - [ ] Test with non-technical user
  - [ ] Note pain points
  - [ ] Identify UX improvements

- [ ] **Refine based on feedback**
  - [ ] Improve instructions
  - [ ] Clarify error messages
  - [ ] Add helpful hints

---

## 📊 Verification Checklist

- [ ] Airgapped device setup complete
- [ ] Safe created with airgapped owner on Ronin Saigon
- [ ] QR code generates correctly
- [ ] Airgapped device scans QR
- [ ] Transaction details display correctly on device (RON, Chain ID 2021)
- [ ] Signature generated on airgapped device
- [ ] Signature QR scans successfully
- [ ] Signature submits to Transaction Service
- [ ] Multiple signatures collected
- [ ] Transaction executes on Ronin Saigon testnet
- [ ] Complete workflow documented

---

## 🎯 Success Criteria

- ✅ Airgapped wallet fully functional
- ✅ End-to-end QR workflow works
- ✅ No manual data entry required
- ✅ Transaction details accurate on device
- ✅ Signatures valid and accepted
- ✅ Threshold logic correct
- ✅ Transaction executes successfully
- ✅ Process documented with evidence

---

## 📝 Deliverables

- [ ] **Airgapped device configured**
  - Wallet initialized
  - Test transactions signed

- [ ] **Workflow documentation**
  - Step-by-step guide with screenshots
  - Video walkthrough
  - Troubleshooting guide

- [ ] **Test results**
  - Success/failure log
  - Issues encountered
  - Performance notes

- [ ] **User feedback**
  - Usability notes
  - Improvement suggestions

---

## ⏭️ Next Steps

Once this milestone is complete, proceed to:
**Milestone 5: Production Deployment**

---

## 📚 References

- [Keystone User Guide](https://support.keyst.one/)
- [AirGap Documentation](https://airgap.it/)
- [Safe CLI Guide](https://github.com/safe-global/safe-cli)

---

**Status Updated:** `__________`  
**Completed By:** `__________`

