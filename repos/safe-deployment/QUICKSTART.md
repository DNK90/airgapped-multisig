# 🚀 QUICK START - Safe Deployment

## Folder hiện tại của bạn

```
safe-deployment/
├── .env.example          ✅ ĐÃ CÓ - Template cho private key
├── setup.sh              ✅ ĐÃ CÓ - Auto setup script
├── package.json          ✅ ĐÃ CÓ
├── hardhat.config.ts     ✅ ĐÃ CÓ
└── scripts/
    └── deploy.ts         ✅ ĐÃ CÓ - Main deployment script
```

---

## Cách 1: Auto Setup (RECOMMENDED) ⭐

```bash
cd /Users/kien.dang/coding/safe-global/safe-multisig-airgapped-project/repos/safe-deployment

# Run auto setup script
./setup.sh
```

Script này sẽ tự động:
1. ✅ Copy `.env.example` → `.env`
2. ✅ Prompt bạn nhập private key
3. ✅ Install dependencies
4. ✅ Link contracts
5. ✅ Compile contracts

**Sau đó chỉ cần:**
```bash
yarn deploy:ronin-saigon
```

---

## Cách 2: Manual Setup

### Bước 1: Copy .env.example
```bash
cd /Users/kien.dang/coding/safe-global/safe-multisig-airgapped-project/repos/safe-deployment

cp .env.example .env
```

### Bước 2: Edit .env
```bash
nano .env
# hoặc
code .env
# hoặc
vi .env
```

**Thêm private key:**
```env
DEPLOYER_PRIVATE_KEY=abc123def456...  # NO 0x prefix!
```

### Bước 3: Install
```bash
yarn install
```

### Bước 4: Link contracts
```bash
ln -s ../safe-smart-account/contracts ./contracts
```

### Bước 5: Compile
```bash
yarn compile
```

### Bước 6: Deploy
```bash
yarn deploy:ronin-saigon
```

---

## Kiểm Tra File .env.example

```bash
# Check file exists
ls -la .env.example

# View content
cat .env.example
```

**Should show:**
```env
DEPLOYER_PRIVATE_KEY=your_private_key_here_without_0x_prefix
RONIN_SAIGON_RPC=https://saigon-testnet.roninchain.com/rpc
...
```

---

## Commands Sẵn Sàng

```bash
# Auto setup (easiest)
./setup.sh

# Manual setup
cp .env.example .env
yarn install
ln -s ../repos/safe-smart-account/contracts ./contracts
yarn compile

# Deploy
yarn deploy:ronin-saigon

# Check what you have
ls -la
```

---

## ⚠️ Important Notes

1. **Private Key Format:**
   - ✅ Correct: `abc123def456...` (64 characters, no 0x)
   - ❌ Wrong: `0xabc123...` (has 0x prefix)

2. **File Location:**
   - `.env.example` is a TEMPLATE
   - `.env` is the ACTUAL config (created by you)
   - `.env` is in `.gitignore` (won't be committed)

3. **Get Testnet RON:**
   - Visit: https://faucet.roninchain.com
   - Connect wallet with deployer address
   - Get testnet RON for gas fees

---

## Troubleshooting

### "File not found: .env.example"
```bash
# You're probably not in the right folder
cd /Users/kien.dang/coding/safe-global/safe-multisig-airgapped-project/repos/safe-deployment

# Check you're in the right place
pwd
ls -la
```

### "DEPLOYER_PRIVATE_KEY not set"
```bash
# Make sure .env exists
ls -la .env

# If not, create it
cp .env.example .env

# Then edit and add your key
nano .env
```

### "Contract not found"
```bash
# Link contracts
ln -s ../safe-smart-account/contracts ./contracts

# Verify link
ls -la contracts/
```

---

## One-Liner Setup

```bash
cd /Users/kien.dang/coding/safe-global/safe-multisig-airgapped-project/repos/safe-deployment && ./setup.sh
```

---

**TẤT CẢ FILES ĐÃ CÓ SẴN!** Chỉ cần chạy `./setup.sh` là xong! 🚀

