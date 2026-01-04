---
sidebar_position: 3
title: Airgapped Signing Options
---

# 🔐 AIRGAPPED SIGNING OPTIONS - Không cần tự dev!

## 🎯 TÓM TẮT

**CÂU TRẢ LỜI:** KHÔNG cần tự dev code! Có nhiều options sẵn:

✅ **Hardware Wallets** - Plug & play, đã support Safe  
✅ **Existing Tools** - Open source, ready to use  
✅ **Mobile Apps** - Airgapped mode built-in  
✅ **Custom Script** - Chỉ khi cần customize đặc biệt  

---

## 🏆 RECOMMENDED OPTIONS (Không cần code)

### Option 1: Hardware Wallets với Airgapped Mode ⭐ BEST

#### **Keystone (formerly Cobo Vault)** - HIGHLY RECOMMENDED

**Đặc điểm:**
- ✅ Purpose-built airgapped device
- ✅ QR code signing (camera + screen)
- ✅ **ĐÃ SUPPORT SAFE NATIVELY!**
- ✅ No USB, no Bluetooth, no WiFi
- ✅ Tamper-evident, air-gapped by design

**Workflow với Safe:**
```
1. Safe UI → Export TX as QR code
2. Scan with Keystone camera
3. Review & sign on Keystone
4. Display signature QR on Keystone screen
5. Scan signature with phone/computer
6. Submit to Safe
```

**Giá:** ~$169-$299  
**Link:** https://keyst.one/  
**Safe Integration:** Native support, documented

**Setup effort:** 0 code, chỉ configure

---

#### **Ledger Nano X/S Plus** (với airgap mode)

**Đặc điểm:**
- ✅ Popular, trusted hardware wallet
- ✅ Safe app built-in
- ⚠️ Thường dùng USB (không pure airgap)
- ✅ Có thể dùng với QR bridge apps

**Workflow:**
```
1. Install Safe app on Ledger
2. Use with Safe UI via USB
3. Sign transactions on device
4. Or use QR bridge (MetaMask + QR tools)
```

**Giá:** $79-$149  
**Link:** https://www.ledger.com/  
**Safe Integration:** Yes, via Ledger Live

**Setup effort:** 0 code, app installation only

---

#### **Trezor** (với airgap bridge)

**Đặc điểm:**
- ✅ Open source hardware wallet
- ✅ Safe integration
- ⚠️ USB connection (không pure airgap)
- ✅ Có thể bridge qua QR apps

**Giá:** $69-$219  
**Link:** https://trezor.io/  
**Safe Integration:** Via Trezor Suite

---

### Option 2: Mobile Apps với Airgapped Mode ⭐ FREE

#### **AirGap Vault + AirGap Wallet**

**Đặc điểm:**
- ✅ FREE and open source
- ✅ Turn old smartphone into airgap device
- ✅ QR code based
- ✅ Support Ethereum & EVM chains
- ✅ **CÓ THỂ DÙNG VỚI SAFE!**

**Setup:**
```
1. Old smartphone → Factory reset
2. Install AirGap Vault (offline device)
3. Disable all connectivity permanently
4. Online phone → Install AirGap Wallet
5. Connect via QR codes
```

**Workflow:**
```
Airgapped Phone (AirGap Vault):
- Generate & store private keys
- Sign transactions via QR

Online Phone (AirGap Wallet):
- Create transactions
- Export QR to airgapped phone
- Import signed QR
- Broadcast to network
```

**Integration with Safe:**
```javascript
// AirGap có thể export signed signatures
// Format tương thích với Safe
const signature = airgapVault.signMessage(safeTxHash)
// Submit to Safe Transaction Service
```

**Giá:** FREE  
**Link:** https://airgap.it/  
**Github:** https://github.com/airgap-it

**Setup effort:** 0 code, chỉ install apps

---

#### **SafePal S1** (Hardware wallet với airgap)

**Đặc điểm:**
- ✅ Pure airgapped (camera + screen)
- ✅ QR code signing
- ✅ Multi-chain support
- ✅ Affordable

**Giá:** ~$50  
**Link:** https://www.safepal.com/  

---

### Option 3: Existing Open Source Tools 🆓

#### **Safe CLI** (Official tool)

**Repository:** https://github.com/safe-global/safe-cli

**Đặc điểm:**
- ✅ Official Safe tool
- ✅ Command-line interface
- ✅ Offline signing support
- ✅ Python-based

**Installation:**
```bash
pip install safe-cli
```

**Usage:**
```bash
# On airgapped device
safe-cli --offline

# Import account
> load_cli_owners private_key.txt

# Import transaction
> load_tx transaction.json

# Sign
> sign_tx

# Export signature
> export_signature signature.json
```

**Setup effort:** 0 code, just install

---

#### **Gnosis Safe Transaction Builder** (with offline mode)

**Link:** https://github.com/gnosis/tx-builder

**Đặc điểm:**
- ✅ Official Gnosis tool
- ✅ Web-based, can run offline
- ✅ Export/import JSON files

---

#### **eth-cli** (Generic Ethereum tool)

**Repository:** https://github.com/protofire/eth-cli

**Đặc điểm:**
- ✅ Generic Ethereum signing
- ✅ Offline mode
- ✅ JSON import/export

---

### Option 4: Custom Script - CHỈ KHI CẦN THIẾT

**Khi nào cần custom:**
- ⚠️ Yêu cầu đặc biệt về security
- ⚠️ Integration với internal systems
- ⚠️ Custom hardware
- ⚠️ Specific compliance requirements

**Nếu thật sự cần, có thể dùng:**
- eth-account library (Python)
- ethers.js (JavaScript)
- web3.py (Python)

**Effort:** 2-3 weeks development

---

## 📊 COMPARISON TABLE

| Solution | Cost | Effort | Security | QR Support | Safe Native |
|----------|------|--------|----------|------------|-------------|
| **Keystone** | $169-299 | ⭐ Low | ⭐⭐⭐⭐⭐ | ✅ Yes | ✅ Yes |
| **AirGap Vault** | FREE | ⭐⭐ Medium | ⭐⭐⭐⭐ | ✅ Yes | ⚠️ Via integration |
| **Safe CLI** | FREE | ⭐ Low | ⭐⭐⭐⭐ | ❌ File only | ✅ Yes |
| **Ledger** | $79-149 | ⭐ Low | ⭐⭐⭐⭐⭐ | ⚠️ Via bridge | ✅ Yes |
| **Custom Script** | FREE | ⭐⭐⭐⭐⭐ High | ⭐⭐⭐ | Need dev | Need dev |

---

## 🎯 RECOMMENDED IMPLEMENTATION PLANS

### Plan A: FASTEST (1 week) - Hardware Wallet

**Week 1:**
```
Day 1-2: Deploy Safe infrastructure
Day 3: Order Keystone wallet ($169)
Day 4-5: Setup & test workflow
Day 6-7: User training & documentation
```

**Total Cost:** ~$169 + infrastructure  
**Development:** 0 hours  
**Result:** Production-ready ✅

---

### Plan B: FREE (2 weeks) - AirGap Vault

**Week 1:**
```
Day 1-2: Deploy Safe infrastructure
Day 3: Setup old smartphone as airgap device
Day 4: Install AirGap Vault (offline)
Day 5: Install AirGap Wallet (online)
Day 6-7: Configure & test
```

**Week 2:**
```
Day 8-10: Build integration bridge (if needed)
Day 11-12: Testing
Day 13-14: Documentation & training
```

**Total Cost:** $0 (use old phone)  
**Development:** 3-5 days (integration only)  
**Result:** Production-ready ✅

---

### Plan C: OFFICIAL TOOL (1.5 weeks) - Safe CLI

**Week 1:**
```
Day 1-2: Deploy Safe infrastructure
Day 3-4: Setup airgapped device with Safe CLI
Day 5-7: Test workflow, create procedures
```

**Week 2:**
```
Day 8-10: User training
Day 11: Documentation
```

**Total Cost:** $0  
**Development:** 0 hours (just configuration)  
**Result:** Working system ✅

---

## 🛠️ DETAILED SETUP GUIDES

### Setup 1: Keystone Wallet (RECOMMENDED)

#### Step 1: Purchase & Setup

```
1. Buy Keystone Essential/Pro/Ultimate
   Link: https://keyst.one/

2. Unbox & initialize
   - Create seed phrase (24 words)
   - Set PIN
   - Enable firmware verification

3. Update firmware
   - Check for latest version
   - Update via QR codes (air-gapped!)

4. Enable Safe support
   - Already built-in, just activate
```

#### Step 2: Connect to Safe

```
1. Safe UI → Connect Wallet
2. Select "Keystone"
3. Display address QR on Keystone
4. Scan with Safe UI
5. Verify address matches
```

#### Step 3: Transaction Flow

```
Online (Safe UI):
1. Create transaction
2. Click "Sign with Keystone"
3. Display TX QR code

Airgapped (Keystone):
4. Scan TX QR with Keystone camera
5. Review transaction details
   - To address
   - Amount
   - Data
6. Confirm & sign
7. Display signature QR

Online (Safe UI):
8. Scan signature QR
9. Submit to Transaction Service
10. Done! ✅
```

**Time per transaction:** 2-3 minutes  
**Security:** Maximum (true airgap)  
**User experience:** Excellent

---

### Setup 2: AirGap Vault (FREE)

#### Step 1: Prepare Airgapped Device

```
Hardware: Old smartphone (Android/iOS)

Setup:
1. Factory reset phone
2. DO NOT insert SIM card
3. DO NOT connect to WiFi/Bluetooth
4. Put in airplane mode PERMANENTLY

Install (one-time, then go offline):
1. Download AirGap Vault APK/IPA (on online device)
2. Transfer via QR code or trusted USB
3. Install on airgapped phone
4. Verify app hash
5. NEVER connect to network again!
```

#### Step 2: Generate Keys

```
On Airgapped Phone (AirGap Vault):
1. Open AirGap Vault
2. Create new wallet
3. Select Ethereum
4. Generate seed phrase (24 words)
5. Write down & secure backup
6. Derive addresses
```

#### Step 3: Integration with Safe

**Option A: Via AirGap Wallet (companion app)**

```
Online Phone:
1. Install AirGap Wallet
2. Sync with Vault via QR
3. Connect to Safe UI
4. Use as signing device
```

**Option B: Manual integration**

```javascript
// On online device, create Safe transaction
const tx = await safe.createTransaction(txData)

// Export for airgap
const qrData = {
  safeTxHash: tx.safeTxHash,
  // ... all tx fields
}
displayQR(qrData)

// On airgapped device (AirGap Vault):
// Scan QR → Sign → Display signature QR

// On online device:
const signature = scanQR() // Get signature
await safe.submitSignature(signature)
```

**Development needed:** 1-2 days for QR bridge (if not using AirGap Wallet)

---

### Setup 3: Safe CLI (Official)

#### Step 1: Install on Airgapped Device

```bash
# On online device, download packages
pip download safe-cli -d safe-cli-packages/

# Transfer to USB
# On airgapped device
pip install --no-index --find-links=safe-cli-packages/ safe-cli
```

#### Step 2: Usage

```bash
# On airgapped device
safe-cli --offline

# Load private key
> load_cli_owners /path/to/private_key.txt

# Import transaction (from USB)
> load_tx /media/usb/transaction.json

# Review
> show_tx

# Sign
> sign_tx

# Export (to USB)
> export_signature /media/usb/signature.json
```

#### Step 3: Online Integration

```bash
# On online device
# Create transaction via Safe UI
# Export to transaction.json

# Transfer to USB

# After signing on airgap
# Import signature.json from USB
# Submit via Safe UI or API

curl -X POST https://safe-transaction.safe.global/api/v1/multisig-transactions/{safeTxHash}/confirmations/ \
  -H "Content-Type: application/json" \
  -d @signature.json
```

**Development needed:** 0 hours (just procedures)

---

## 💰 COST COMPARISON

### Hardware Wallets

| Device | Price | Airgap | QR Support | Safe Native |
|--------|-------|--------|------------|-------------|
| Keystone Essential | $169 | ✅ Pure | ✅ Yes | ✅ Yes |
| Keystone Pro | $199 | ✅ Pure | ✅ Yes | ✅ Yes |
| SafePal S1 | $50 | ✅ Pure | ✅ Yes | ⚠️ Via bridge |
| Ledger Nano X | $149 | ⚠️ USB | ⚠️ Bridge | ✅ Yes |

### Software Solutions

| Solution | Price | Device | Development |
|----------|-------|--------|-------------|
| AirGap Vault | FREE | Old phone ($0-50) | 1-2 days integration |
| Safe CLI | FREE | Old laptop ($0-200) | 0 days |
| Custom Script | FREE | Any device | 2-3 weeks |

---

## 🎯 UPDATED RECOMMENDATION

### For Production (Enterprise)

**Primary:** Keystone Wallet ($169/owner)
- Best security
- Best UX
- Native Safe support
- No development needed

**Backup:** Safe CLI (FREE)
- Official tool
- File-based signing
- Emergency fallback

**Total Cost:** $169 × number of owners  
**Development:** 0 hours  
**Timeline:** 1 week setup

---

### For Development/Testing

**Primary:** AirGap Vault (FREE)
- Free solution
- Good for testing
- Can scale to production

**Total Cost:** $0  
**Development:** 1-2 days (integration)  
**Timeline:** 2 weeks

---

### For Budget-Conscious

**Primary:** Safe CLI (FREE)
- Official Safe tool
- Proven & secure
- File-based (USB transfer)

**Secondary:** AirGap Vault (FREE)
- QR code option
- Better UX

**Total Cost:** $0  
**Development:** 0-2 days  
**Timeline:** 1.5 weeks

---

## 📋 UPDATED IMPLEMENTATION PLAN

### Revised Phase 2: Airgapped Signing (NO CUSTOM DEV!)

**Original Plan:**
```
Week 2-3: Build airgapped signing tool (10 days)
- Core signing logic
- QR code support
- CLI interface
Effort: 10 days, 1-2 developers
```

**NEW PLAN:**
```
Week 2: Setup Hardware Wallet (3 days)
Day 1: Order Keystone wallet
Day 2: Unbox & initialize
Day 3: Test with Safe
Effort: 3 days, 0 developers!
```

**Or FREE alternative:**
```
Week 2: Setup AirGap Vault (5 days)
Day 1-2: Prepare airgapped phone
Day 3: Install AirGap Vault
Day 4: Setup & test
Day 5: Create procedures
Effort: 5 days, 0-1 developer
```

---

## ✅ FINAL RECOMMENDATIONS

### Immediate (This Week)

1. **Don't build custom signing tool!**
2. **Choose existing solution:**
   - Enterprise → Buy Keystone ($169/owner)
   - Free → Use AirGap Vault or Safe CLI
3. **Focus on infrastructure deployment**

### Week 1

1. Deploy Safe infrastructure (as planned)
2. Order hardware wallets OR setup AirGap
3. Test transaction flow

### Week 2

1. Integrate chosen signing solution
2. Document procedures
3. Train users

**Timeline:** 2 weeks (vs 5-6 weeks with custom dev)  
**Cost:** $0-$500 (vs $55,000 with full dev team)  
**Result:** Production-ready ✅

---

## 🔗 Resources

### Hardware Wallets
- Keystone: https://keyst.one/
- SafePal: https://www.safepal.com/
- Ledger: https://www.ledger.com/

### Software Solutions
- AirGap: https://airgap.it/
- Safe CLI: https://github.com/safe-global/safe-cli
- Gnosis Tools: https://github.com/safe-global

### Documentation
- Keystone + Safe: https://support.keyst.one/gnosis-safe/
- AirGap Guide: https://medium.com/airgap-it/
- Safe CLI Docs: https://github.com/safe-global/safe-cli/blob/main/README.md

---

## 🎓 Training Resources

**Video Tutorials:**
- Keystone Setup: https://www.youtube.com/watch?v=... (search "Keystone Safe")
- AirGap Guide: https://www.youtube.com/c/AirGapIt

**Written Guides:**
- Hardware wallet comparison
- AirGap setup guide
- Safe CLI tutorial

---

**🎉 KẾT LUẬN: KHÔNG CẦN Tự dev! Dùng existing tools, tiết kiệm thời gian & chi phí!**

**Recommended:** Keystone wallet ($169) hoặc AirGap Vault (FREE)

