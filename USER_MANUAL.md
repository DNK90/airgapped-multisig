# 🔐 Safe Airgapped Multisig - User Manual

**Complete guide for running and testing the Safe airgapped multisig workflow on Ronin Network**

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation & Setup](#installation--setup)
3. [Running the Application](#running-the-application)
4. [Complete Workflow Tutorial](#complete-workflow-tutorial)
5. [Troubleshooting](#troubleshooting)
6. [FAQ](#faq)

---

## Prerequisites

### Required Software

- **Node.js**: v18+ or v20+
- **Yarn**: v1.22+
- **Ronin Wallet Extension**: Installed in Chrome/Brave browser
- **Ronin Testnet RON**: Get from faucet

### Required Accounts

1. **At least 3 Ronin Wallet accounts** (for multisig testing)
2. **Ronin Saigon Testnet RON** (for gas fees)

### Get Testnet RON

```bash
# Visit Ronin Saigon Faucet
https://saigon-app.roninchain.com/faucet

# Request testnet RON for each of your 3 accounts
```

---

## Installation & Setup

### 1. Navigate to Web App Directory

```bash
# From project root
cd repos/safe-wallet-monorepo/apps/web
```

### 2. Install Dependencies

```bash
# Install all dependencies (run from apps/web)
yarn install

# This will take 5-10 minutes
```

### 3. Configure Environment

```bash
# Create .env.local file (in apps/web directory)
cat > .env.local << EOF
# Ronin Saigon Testnet RPC
NEXT_PUBLIC_RONIN_SAIGON_RPC_URL=https://saigon-testnet.roninchain.com/rpc

# Chain ID
NEXT_PUBLIC_RONIN_SAIGON_CHAIN_ID=2021
EOF
```

### 4. Verify Installation

```bash
# Check Node version
node --version
# Should show: v18.x.x or v20.x.x

# Check Yarn version
yarn --version
# Should show: 1.22.x

# Verify dependencies installed
ls node_modules | wc -l
# Should show: 1000+ packages
```

---

## Running the Application

### Start Development Server

```bash
# From project root, navigate to web app
cd repos/safe-wallet-monorepo/apps/web

# Start Next.js dev server
yarn dev

# Server will start on http://localhost:3000
# Wait for "ready - started server on 0.0.0.0:3000"
```

### Verify Server Running

```bash
# Open browser and visit:
http://localhost:3000/airgapped-index

# You should see:
# "🔐 Safe Airgapped Multisig"
# "Ronin Network Workflow"
```

---

## Complete Workflow Tutorial

### 🎯 Overview

```
Step 1: Create Safe Wallet (3 owners, threshold 2)
Step 2: Build Transaction (ETH transfer)
Step 3: Sign Transaction (Owner 1)
Step 4: Sign Transaction (Owner 2)
Step 5: Collect Signatures (2/2)
Step 6: Execute Transaction
```

---

### Step 1: Create Safe Wallet

#### 1.1 Navigate to Create Safe Page

```bash
# Open browser
http://localhost:3000/create-safe-poc
```

#### 1.2 Connect Ronin Wallet

- Click **"Connect to Ronin Saigon"** button
- Ronin Wallet popup will appear
- Click **"Connect"**
- Verify connection: See "✅ Connected: 0x..."

#### 1.3 Prepare Owner Addresses

You need **3 Ronin wallet addresses**:

```bash
# Owner 1 (Connected wallet)
0xb4A22CC5B5E7BBe3750D18bc24694DD32eC8ED31

# Owner 2 (Switch account in Ronin Wallet)
0x853E5F8BF7FD420b2F970da9bD88173b08b46131

# Owner 3 (Switch account in Ronin Wallet)
0x09a8f028Ec27F69fc3F606953efa55a6c596372D
```

**How to get addresses:**
1. Click Ronin Wallet extension
2. Copy address
3. Switch account
4. Copy next address
5. Repeat

#### 1.4 Configure Safe Settings

1. **Owners Section:**
   - Owner 1: Paste first address
   - Click **"+ Add Owner"**
   - Owner 2: Paste second address
   - Click **"+ Add Owner"**
   - Owner 3: Paste third address

2. **Threshold:**
   - Set to **2** (2 out of 3 signatures required)

3. **Review:**
   ```
   Owners: 3
   ✓ 0xb4A22CC5B5E7BBe3750D18bc24694DD32eC8ED31
   ✓ 0x853E5F8BF7FD420b2F970da9bD88173b08b46131
   ✓ 0x09a8f028Ec27F69fc3F606953efa55a6c596372D
   
   Threshold: 2
   ```

#### 1.5 Deploy Safe

1. Click **"Deploy Safe"**
2. Ronin Wallet popup appears
3. Review transaction:
   - Gas fee: ~0.001 RON
   - Contract: ProxyFactory
4. Click **"Confirm"**
5. Wait for transaction (10-15 seconds)

#### 1.6 Save Safe Address

```bash
# After deployment, you'll see:
✅ Safe Deployed Successfully!
Safe Address: 0x4f8d677d0370e79664e5b2133f0f2d4ac2a12d0d

# IMPORTANT: Copy and save this address!
# You'll need it for all subsequent steps
```

**Verify on Explorer:**
```bash
https://saigon-app.roninchain.com/address/0x4f8d677d0370e79664e5b2133f0f2d4ac2a12d0d

# You should see:
# - Contract created
# - Owners listed
# - Threshold: 2
```

---

### Step 2: Build Transaction

#### 2.1 Navigate to Transaction Builder

```bash
http://localhost:3000/airgapped-builder
```

#### 2.2 Fill Transaction Details

**Mode:** Simple Transfer

1. **Safe Address:**
   ```
   0x4f8d677d0370e79664e5b2133f0f2d4ac2a12d0d
   ```
   (Use the address from Step 1.6)

2. **Recipient Address:**
   ```
   0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0
   ```
   (Any valid address - can be one of your wallets)

3. **Amount (RON):**
   ```
   2
   ```
   (2 RON = 2000000000000000000 wei)

4. **Nonce:**
   ```
   0
   ```
   (First transaction = nonce 0)

5. **Chain ID:**
   ```
   2021
   ```
   (Ronin Saigon Testnet)

#### 2.3 Generate Transaction QR

1. Review transaction details
2. Click **"Generate Transaction QR"**
3. QR code appears:
   - Size: 400x400px
   - Contains: Safe address, transaction data, chain ID
   - Payload size: ~800 characters

#### 2.4 Download QR Code

1. Click **"Download QR Code"**
2. File saved as: `safe-transaction-qr.png`
3. Save to a location you can access on signing devices

**Verify QR Content:**
```json
{
  "version": "1.0.0",
  "network": 2021,
  "safe": "0x4f8d677d0370e79664e5b2133f0f2d4ac2a12d0d",
  "transaction": {
    "to": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0",
    "value": "2000000000000000000",
    "data": "0x",
    "operation": 0,
    "nonce": 0,
    ...
  }
}
```

---

### Step 3: Sign Transaction (Owner 1)

#### 3.1 Navigate to Scanner Page

```bash
http://localhost:3000/airgapped-scanner
```

#### 3.2 Upload Transaction QR

**Step 1: Scan Transaction QR**

1. Click **"Choose File"** button
2. Select `safe-transaction-qr.png` (from Step 2.4)
3. QR code scans automatically
4. Transaction details appear:

```
✅ Transaction Scanned

Chain ID: 2021 (Ronin Saigon)
Safe Address: 0x4f8d...d0d
To: 0x742d...bEb0
Value: 2.0 RON
Operation: Call
Nonce: 0
```

#### 3.3 Connect Wallet (Owner 1)

**Step 2: Sign Transaction**

1. Click **"Connect Wallet"**
2. Ronin Wallet popup
3. **IMPORTANT:** Make sure you're on **Owner 1 account**
   ```
   0xb4A22CC5B5E7BBe3750D18bc24694DD32eC8ED31
   ```
4. Click "Connect"
5. See: "✅ Wallet Connected"

#### 3.4 Sign Transaction

1. Review transaction details one more time
2. Click **"Sign Transaction"**
3. Ronin Wallet popup:
   - Message: "Sign this message to approve the Safe transaction"
   - Type: Personal signature (eth_sign)
4. Click **"Sign"**
5. Signature generated:

```
✅ Signed!
Signature: 0xe5769fe632484160665dded2239565dd3f391d63...
```

#### 3.5 Save Signature

**Step 3: Signature QR Code**

QR code auto-generated with:
- Signature
- Signer address
- Chain ID
- Safe address
- **Full transaction data** (important!)

**Download Signature:**
1. Click **"Download Signature QR"**
2. File saved as: `signature-{timestamp}.png`
3. Save as: `signature-owner1.png`

**OR Copy JSON:**
1. See "📋 Signature JSON Data" section
2. Click **"📋 Copy JSON"**
3. Paste to notepad
4. Save as: `signature-owner1.json`

```json
{
  "signature": "0xe5769fe632484160665dded2239565dd3f391d63c68f9f06800cb67a68362fd3501225d99376e16ebf0ced8a8ba519a019e56f5c8af3b160427c9d05dffc68d51c",
  "signer": "0xb4A22CC5B5E7BBe3750D18bc24694DD32eC8ED31",
  "chainId": 2021,
  "safeAddress": "0x4f8d677d0370e79664e5b2133f0f2d4ac2a12d0d",
  "transaction": { ... }
}
```

---

### Step 4: Sign Transaction (Owner 2)

#### 4.1 Switch Wallet Account

**In Ronin Wallet:**
1. Click Ronin extension
2. Click account dropdown
3. Switch to **Owner 2**:
   ```
   0x853E5F8BF7FD420b2F970da9bD88173b08b46131
   ```

#### 4.2 Repeat Signing Process

Follow same steps as Step 3:

1. **Upload same transaction QR** (`safe-transaction-qr.png`)
2. **Wallet auto-updates** to Owner 2 (check address!)
3. **Click "Sign Transaction"**
4. **Ronin Wallet popup** → Sign
5. **Download signature** as `signature-owner2.png`

```json
{
  "signature": "0x6117d63d6ba80d658494ef5a065d20d46bba8e05f40f436e0e9422ada9f3a8fe1e62468fbd9437b946c94c2df33109f36ae7d9ae245f818abcec32a226f2bdc21b",
  "signer": "0x853E5F8BF7FD420b2F970da9bD88173b08b46131",
  "chainId": 2021,
  "safeAddress": "0x4f8d677d0370e79664e5b2133f0f2d4ac2a12d0d",
  "transaction": { ... }
}
```

**Now you have:**
- ✅ Signature from Owner 1
- ✅ Signature from Owner 2
- ✅ Threshold met (2/2)

---

### Step 5: Collect Signatures

#### 5.1 Navigate to Collector Page

```bash
http://localhost:3000/airgapped-collector
```

#### 5.2 Set Threshold

```
Signature Threshold: 2
```

(This should match your Safe's threshold)

#### 5.3 Connect Wallet (For Gas Payment)

**⚠️ Wallet Required for Execution**

1. Click **"Connect Wallet"**
2. Ronin Wallet popup
3. Connect with **any account** (doesn't need to be Safe owner)
4. This account will pay gas fees
5. See: "✅ Wallet Connected"

#### 5.4 Upload Signature 1

**Method A: Upload QR Code**

1. Click **"Scan Signatures"**
2. Click **"Choose File"**
3. Select `signature-owner1.png`
4. Signature parsed and added:

```
✅ Signature 1 Added
Signer: 0xb4A2...ED31
Progress: 1/2
```

**Method B: Manual Paste** (if QR fails)

1. Click **"Switch to Manual Paste"**
2. Open `signature-owner1.json`
3. Copy entire JSON
4. Paste into textarea
5. Click **"Add Signature"**

#### 5.5 Upload Signature 2

Repeat same process:
1. Upload `signature-owner2.png`
2. OR paste JSON from `signature-owner2.json`
3. See: "✅ Signature 2 Added"

```
Progress: 2/2
✅ Ready to Submit
```

#### 5.6 Fetch Safe Owners (Optional but Recommended)

**Verify signers are actually owners:**

1. Click **"Fetch Owners"**
2. Contract query happens
3. See owners list:

```
Safe Address: 0x4f8d...d0d
Owners (3):

✅ Owner 1: 0xb4A2...ED31 [Signed]
✅ Owner 2: 0x853E...6131 [Signed]
⏳ Owner 3: 0x09a8...372D
```

This confirms signatures are from valid owners!

#### 5.7 Verify Signatures On-Chain

**Pre-validate before submitting:**

1. Scroll to **"Signature Verification"** section
2. Click **"Verify Signatures On-Chain"**
3. Contract call `checkNSignatures()`
4. Wait 2-3 seconds
5. See result:

```
✅ Verified
All signatures are valid!
```

**If verification fails:**
```
❌ Verification Failed
GS026: Invalid owner provided
```
→ Check that signers are Safe owners
→ Check transaction data is correct

---

### Step 6: Execute Transaction

#### 6.1 Review Before Execution

**Final Checklist:**
- ✅ Threshold met: 2/2 signatures
- ✅ Safe owners fetched and verified
- ✅ Signatures verified on-chain
- ✅ Wallet connected for gas payment
- ✅ Transaction details correct

#### 6.2 Submit Transaction

1. Click **"Submit Transaction"**
2. Console logs show:
   ```
   === Submitting Safe Transaction ===
   Chain ID: 2021
   Safe Address: 0x4f8d...d0d
   Signatures: 2
   Signers: [0xb4A2...ED31, 0x853E...6131]
   Executor wallet: 0x... (Ronin Wallet)
   Transaction Data: { to, value, data, ... }
   ```

3. Ronin Wallet popup appears:
   ```
   Contract Interaction
   To: 0x4f8d...d0d (Safe)
   Function: execTransaction
   Gas: ~150,000
   Fee: ~0.001 RON
   ```

4. **Review carefully** → Click **"Confirm"**

#### 6.3 Wait for Confirmation

```
Executing Safe transaction...
Transaction sent: 0xabc123...
Waiting for confirmation...
```

Wait 10-15 seconds...

```
✅ Transaction submitted successfully!

TX Hash:
0xabc123def456...

Check on block explorer.
```

#### 6.4 Verify on Explorer

```bash
# Visit Ronin Saigon Explorer
https://saigon-app.roninchain.com/tx/0xabc123def456...

# You should see:
# - Status: Success ✅
# - From: Safe Contract 0x4f8d...d0d
# - To: 0x742d...bEb0
# - Value: 2 RON
# - Function: execTransaction
```

#### 6.5 Verify Balance Changes

**Check recipient balance:**
```bash
https://saigon-app.roninchain.com/address/0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0

# Should show +2 RON received
```

**Check Safe balance:**
```bash
https://saigon-app.roninchain.com/address/0x4f8d677d0370e79664e5b2133f0f2d4ac2a12d0d

# Should show -2 RON sent
# Nonce increased: 0 → 1
```

---

## 🎉 Success!

You have successfully:
- ✅ Created a Safe multisig wallet (3 owners, threshold 2)
- ✅ Built a transaction (2 RON transfer)
- ✅ Generated transaction QR code
- ✅ Signed transaction with 2 owners (airgapped workflow)
- ✅ Generated signature QR codes
- ✅ Collected signatures
- ✅ Verified signatures on-chain
- ✅ Executed Safe transaction
- ✅ Verified on blockchain explorer

---

## Troubleshooting

### Issue: QR Code Won't Scan

**Symptoms:**
```
Could not read QR code from image
Dimensions could be not found
```

**Solution:**
1. Use **Manual Paste** instead
2. Click "Switch to Manual Paste"
3. Copy JSON from console or signature display
4. Paste and click "Add Signature"

---

### Issue: GS026 Error

**Symptoms:**
```
execution reverted: "GS026"
Invalid owner provided
```

**Causes:**
1. Signer is not a Safe owner
2. Wrong Safe address
3. Transaction data mismatch

**Solution:**
1. Click "Fetch Owners" to verify
2. Check all signers are in owner list
3. Regenerate signatures if needed
4. Use "Verify Signatures On-Chain" before submit

---

### Issue: Wallet Not Detected

**Symptoms:**
```
No wallet found
Please connect Ronin Wallet
```

**Solution:**
1. Install Ronin Wallet extension
2. Reload page
3. Check browser console for errors
4. Try different browser (Chrome/Brave)

---

### Issue: Transaction Fails - Insufficient Funds

**Symptoms:**
```
Insufficient funds for gas
```

**Solution:**
1. Get testnet RON from faucet:
   ```
   https://saigon-app.roninchain.com/faucet
   ```
2. Wait 1 minute
3. Check balance
4. Retry transaction

---

### Issue: Wrong Nonce

**Symptoms:**
```
Nonce too low
Nonce too high
```

**Solution:**
1. In Transaction Builder page
2. Click "Get Current Nonce" button next to nonce input
3. Use the fetched nonce value
4. Rebuild transaction QR

---

## FAQ

### Q: Can I use this on Mainnet?

**A:** This is a testnet POC. Do NOT use on mainnet without thorough auditing and testing.

---

### Q: How many owners can I have?

**A:** Technically unlimited, but recommended:
- Minimum: 2 owners
- Maximum: 20 owners (UI limitation)
- Optimal: 3-7 owners

---

### Q: What if I lose a signature?

**A:** Regenerate it:
1. Go to Scanner page
2. Upload original transaction QR
3. Connect wallet (same owner)
4. Sign again
5. You'll get identical signature (deterministic)

---

### Q: Can threshold be 1/1?

**A:** Yes, but defeats the purpose of multisig. Minimum recommended: 2/3.

---

### Q: How to change Safe owners/threshold?

**A:** After deployment, you need to:
1. Create a transaction that calls Safe's `addOwnerWithThreshold()` or `changeThreshold()`
2. Get signatures from current owners
3. Execute via same workflow

This requires advanced knowledge of Safe contract ABI.

---

### Q: QR code too large to scan?

**A:** Use Manual Paste:
- Transaction Builder: Copy transaction JSON
- Scanner: Paste instead of scanning
- Works 100% of time, bypasses QR limitations

---

### Q: Can I test with 1 wallet account?

**A:** No, you need at least 2 different accounts:
- To create a 2/2 Safe
- To generate 2 different signatures

Create multiple accounts in Ronin Wallet (free).

---

## Advanced Usage

### Testing Edge Cases

**Test 1: Threshold Not Met**
- Create 3/5 Safe
- Collect only 2 signatures
- Try to submit → Should show "Not enough signatures"

**Test 2: Duplicate Signature**
- Try to add same signature twice
- Should show: "Signature from this signer already collected"

**Test 3: Wrong Transaction**
- Sign Transaction A
- Try to submit signature for Transaction B
- Verification should fail

**Test 4: Non-Owner Signature**
- Create Safe with Owner 1, 2, 3
- Sign with Owner 4 (not in Safe)
- Verification fails: GS026

---

## Next Steps

After successful POC testing:

1. **Deploy to Mainnet** (with audit!)
2. **Implement contract interaction** (not just ETH transfer)
3. **Add more transaction types** (ERC20, NFT, etc.)
4. **Integrate with hardware wallets** (Ledger, Trezor)
5. **Mobile app** for better QR scanning

---

## Support

**Issues?**
- Check console logs (F12 → Console)
- Check Tenderly for transaction traces
- Review this manual's Troubleshooting section

**Need Help?**
- Create GitHub issue
- Include: screenshots, console logs, transaction hash

---

**Happy Testing! 🚀**

Last Updated: January 4, 2026

