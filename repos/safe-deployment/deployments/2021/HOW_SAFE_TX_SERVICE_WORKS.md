# 🔍 Safe Transaction Service - Contract Configuration

**Question:** Chỗ nào trong code dùng SAFE_* env vars?

**Answer:** Safe-transaction-service **KHÔNG sử dụng** SAFE_* environment variables! ❌

---

## 🎯 Cách Safe Transaction Service Hoạt Động

### ❌ KHÔNG dùng env vars cho contract addresses

Safe-transaction-service **KHÔNG** có các env vars như:
- ~~SAFE_CONTRACT_ADDRESS~~
- ~~SAFE_PROXY_FACTORY_ADDRESS~~
- ~~SAFE_MULTI_SEND_ADDRESS~~

### ✅ Thay vào đó: Auto-discovery từ blockchain

Safe-transaction-service tự động phát hiện contracts qua:

#### 1. **Event Indexing** (Primary Method)

**File:** `safe_transaction_service/history/models.py`

```python
# SafeMasterCopy model - stores Safe singleton addresses
class SafeMasterCopy(MonitoredAddress):
    version = models.CharField(max_length=20)
    deployer = models.CharField(max_length=50, default="Safe")
    l2 = models.BooleanField(default=False)
```

**Cách hoạt động:**
- Service lắng nghe `ProxyCreation` events từ ProxyFactory
- Khi có Safe mới được tạo, nó tự động detect master copy address
- Lưu vào database (SafeMasterCopy table)

**Code reference:**
```python
# File: safe_transaction_service/history/constants.py
SAFE_PROXY_FACTORY_CREATION_EVENT_TOPIC = event_abi_to_log_topic(
    {"type": "event", "name": "ProxyCreation", ...}
)

# File: safe_transaction_service/history/models.py
# Line ~496
if HexBytes(log["topics"][0]) == SAFE_PROXY_FACTORY_CREATION_EVENT_TOPIC:
    # Process ProxyCreation event
    # Extract Safe address and master copy
```

#### 2. **Database Models**

Contract info được lưu trong database:

```python
# SafeMasterCopy - Safe singleton addresses
- address (Primary)
- version (1.3.0, 1.4.1, etc)
- l2 (True/False)
- deployer (Safe, Gnosis, etc)

# ProxyFactory - Factory addresses  
- address
- initial_block_number
- tx_block_number

# SafeContract - Individual Safe instances
- address
- master_copy (foreign key to SafeMasterCopy)
- ethereum_tx (creation transaction)
```

---

## 🔧 Environment Variables That Safe-TX-Service DOES Use

### File: `config/settings/base.py`

```python
# ✅ THESE are used:

ETHEREUM_NODE_URL = env("ETHEREUM_NODE_URL")
# RPC endpoint để kết nối blockchain

ETHEREUM_TRACING_NODE_URL = env("ETHEREUM_TRACING_NODE_URL", default=None)
# RPC với tracing support (for L1)

ETH_L2_NETWORK = env.bool("ETH_L2_NETWORK", default=True)
# True if L2 (like Ronin), False if L1

DATABASE_URL = env("DATABASE_URL")
# PostgreSQL database

REDIS_URL = env("REDIS_URL")
# Redis for caching

CELERY_BROKER_URL = env("CELERY_BROKER_URL")
# Celery task queue

# ... and many more Django/app settings
```

### ❌ These env vars DON'T EXIST in safe-transaction-service:

```python
# NOT USED:
SAFE_CONTRACT_ADDRESS
SAFE_PROXY_FACTORY_ADDRESS
SAFE_MULTI_SEND_ADDRESS
SAFE_L2_CONTRACT_ADDRESS
SAFE_DEFAULT_CALLBACK_HANDLER
# ... etc
```

---

## 💡 Vậy Làm Sao Service Biết Contracts Ở Đâu?

### Option 1: Auto-Discovery (Recommended) ✅

Service tự động phát hiện khi:
1. User creates Safe qua ProxyFactory
2. ProxyFactory emits `ProxyCreation` event
3. Service indexes event
4. Lưu Safe address + master copy vào DB

**Ưu điểm:**
- ✅ Không cần config manual
- ✅ Support multiple Safe versions
- ✅ Auto-detect upgrades

### Option 2: Manual Setup (Alternative)

Nếu cần bootstrap hoặc add contracts manually:

#### A. Add Master Copy to Database

```python
# Django shell
python manage.py shell

from safe_transaction_service.history.models import SafeMasterCopy

SafeMasterCopy.objects.create(
    address='0xB764E37F9e5460826897Cd7476b5Ed95cf3929f4',  # SafeL2 on Ronin
    version='1.4.1',
    deployer='Custom',
    l2=True,
    initial_block_number=44561375,
    tx_block_number=44561375
)
```

#### B. Add ProxyFactory

```python
from safe_transaction_service.history.models import ProxyFactory

ProxyFactory.objects.create(
    address='0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92',
    initial_block_number=44561375,
    tx_block_number=44561378
)
```

---

## 🎯 Vậy File `.env` Của Chúng Ta Dùng Làm Gì?

### File: `safe-transaction-service.env`

Có variables như `SAFE_CONTRACT_ADDRESS` nhưng **KHÔNG được sử dụng** bởi service!

**Tại sao tôi tạo file này?**
- ❌ Nhầm lẫn - tưởng service dùng
- ℹ️ Thực tế service dùng auto-discovery
- 📝 File này chỉ có thể dùng làm reference

### ✅ Variables Thực Sự Cần Thiết:

```env
# REQUIRED - Service WILL use these:

ETHEREUM_NODE_URL=https://saigon-testnet.roninchain.com/rpc
ETHEREUM_TRACING_NODE_URL=https://saigon-testnet.roninchain.com/rpc
ETH_L2_NETWORK=1
CHAIN_ID=2021

DATABASE_URL=psql://postgres:postgres@localhost:5432/safe_tx_ronin
REDIS_URL=redis://localhost:6379/0
CELERY_BROKER_URL=redis://localhost:6379/0

DJANGO_SETTINGS_MODULE=config.settings.local
DJANGO_SECRET_KEY=your-secret-key
```

### ❌ Variables KHÔNG Cần Thiết (Service Không Dùng):

```env
# These are IGNORED by safe-transaction-service:

SAFE_CONTRACT_ADDRESS=...
SAFE_PROXY_FACTORY_ADDRESS=...
SAFE_MULTI_SEND_ADDRESS=...
SAFE_L2_CONTRACT_ADDRESS=...
# ... etc
```

---

## 📋 Corrected .env File

### For Ronin Saigon - MINIMAL VERSION

```env
# ==========================================
# REQUIRED: Django Configuration
# ==========================================
PYTHONPATH=/app/
DJANGO_SETTINGS_MODULE=config.settings.local
DJANGO_SECRET_KEY=ronin-saigon-secret-key
DEBUG=1

# ==========================================
# REQUIRED: Database
# ==========================================
DATABASE_URL=psql://postgres:postgres@localhost:5432/safe_tx_ronin_saigon

# ==========================================
# REQUIRED: Redis & Celery
# ==========================================
REDIS_URL=redis://localhost:6379/0
CELERY_BROKER_URL=redis://localhost:6379/0

# ==========================================
# REQUIRED: Ethereum/Ronin Network
# ==========================================
ETHEREUM_NODE_URL=https://saigon-testnet.roninchain.com/rpc
ETHEREUM_TRACING_NODE_URL=https://saigon-testnet.roninchain.com/rpc

# L2 Network (Ronin is L2)
ETH_L2_NETWORK=1

# Optional but recommended
CHAIN_ID=2021

# ==========================================
# OPTIONAL: Block Explorer
# ==========================================
ETHERSCAN_API_URL=https://saigon-explorer.roninchain.com/api
ETHERSCAN_API_KEY=

# ==========================================
# OPTIONAL: Indexing Configuration  
# ==========================================
ETH_REORG_BLOCKS=10
ETHEREUM_BLOCK_RANGE=100

# ==========================================
# REMOVED: These don't do anything!
# ==========================================
# SAFE_CONTRACT_ADDRESS=...              ❌ NOT USED
# SAFE_PROXY_FACTORY_ADDRESS=...         ❌ NOT USED
# SAFE_MULTI_SEND_ADDRESS=...            ❌ NOT USED
# ... Service auto-discovers these via events
```

---

## 🚀 Setup Steps for Ronin Saigon

### 1. Create .env with ONLY needed vars

```bash
cd safe-transaction-service
cat > .env << 'EOF'
ETHEREUM_NODE_URL=https://saigon-testnet.roninchain.com/rpc
ETH_L2_NETWORK=1
CHAIN_ID=2021
DATABASE_URL=psql://postgres:postgres@localhost:5432/safe_tx_ronin
REDIS_URL=redis://localhost:6379/0
CELERY_BROKER_URL=redis://localhost:6379/0
DJANGO_SETTINGS_MODULE=config.settings.local
DJANGO_SECRET_KEY=change-me-in-production
DEBUG=1
EOF
```

### 2. Setup Database

```bash
docker-compose up -d db redis
python manage.py migrate
```

### 3. (Optional) Manually Add Safe Contracts

```bash
python manage.py shell

from safe_transaction_service.history.models import SafeMasterCopy, ProxyFactory

# Add SafeL2 singleton
SafeMasterCopy.objects.create(
    address='0xB764E37F9e5460826897Cd7476b5Ed95cf3929f4',
    version='1.4.1',
    deployer='Ronin-Custom',
    l2=True,
    initial_block_number=44561375,
    tx_block_number=44561375
)

# Add ProxyFactory
ProxyFactory.objects.create(
    address='0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92',
    initial_block_number=44561375,
    tx_block_number=44561378
)
```

### 4. Start Indexing

```bash
# Start event indexers
python manage.py index_proxy_factories --daemon

# Start web server
python manage.py runserver
```

Service will now:
- ✅ Listen for ProxyCreation events
- ✅ Auto-discover new Safes
- ✅ Index transactions
- ✅ No need for SAFE_* env vars!

---

## ✅ Summary

**Q: Chỗ nào dùng SAFE_* env vars?**

**A: KHÔNG CÓ CHỖ NÀO!** ❌

Safe-transaction-service:
- ❌ KHÔNG đọc `SAFE_CONTRACT_ADDRESS`
- ❌ KHÔNG đọc `SAFE_PROXY_FACTORY_ADDRESS`
- ❌ KHÔNG cần contract addresses trong env

Thay vào đó:
- ✅ Auto-discovers contracts từ blockchain events
- ✅ Stores trong database (SafeMasterCopy, ProxyFactory models)
- ✅ Chỉ cần `ETHEREUM_NODE_URL` để connect

**Corrected .env file:**
- Remove all `SAFE_*` variables
- Keep only: ETHEREUM_NODE_URL, DATABASE_URL, REDIS_URL, etc.
- Service sẽ tự động detect contracts!

---

**Files to update:**
1. `deployments/2021/safe-transaction-service.env` - Remove SAFE_* vars
2. `deployments/2021/CONFIG_GUIDE.md` - Update documentation
3. Create setup script to add contracts to DB instead


