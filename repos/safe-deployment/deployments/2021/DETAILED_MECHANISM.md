# 🔍 Safe Transaction Service - Cơ Chế Hoạt Động Chi Tiết

**Date:** January 3, 2026  
**Topic:** Event Indexing & Auto-Discovery Mechanism

---

## 🎯 TRẢ LỜI CÂU HỎI

### ❓ "Transaction service sẽ lắng nghe bất kì event nào trùng với tên event SAFE_PROXY_FACTORY_CREATION_EVENT_TOPIC?"

### ✅ Trả lời: KHÔNG! Nó phức tạp hơn thế nhiều!

Safe-transaction-service:
- ❌ KHÔNG lắng nghe "bất kỳ event nào trùng tên"
- ✅ Chỉ lắng nghe events từ **các địa chỉ cụ thể** trong database
- ✅ Sử dụng **event topics** để filter logs
- ✅ Support **nhiều versions** của cùng một event

---

## 🏗️ Kiến Trúc Tổng Quan

```
┌─────────────────────────────────────────────────────────────────┐
│                    Safe Transaction Service                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 1. Query database
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    PostgreSQL Database                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  ProxyFactory Table                                       │  │
│  │  - address: 0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92  │  │
│  │  - initial_block_number: 44561378                        │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 2. Get addresses
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    ProxyFactoryIndexer                           │
│  - Fetch events từ SPECIFIC addresses only                      │
│  - Filter by event topics (ProxyCreation)                       │
│  - Decode events                                                │
│  - Process & save to database                                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 3. Call eth_getLogs
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Ethereum RPC Node (Ronin)                       │
│  eth_getLogs({                                                   │
│    address: ["0x88dd1A82..."],  ← SPECIFIC addresses           │
│    topics: [["0x4f51..."]],     ← ProxyCreation topic          │
│    fromBlock: 44561378,                                         │
│    toBlock: 44570000                                            │
│  })                                                             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 4. Return matching logs
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Process Events                               │
│  - Decode log data                                              │
│  - Extract Safe address from event                              │
│  - Create SafeContract record                                   │
│  - Save to database                                             │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔍 Cơ Chế Chi Tiết - Step by Step

### Step 1: Setup - Add ProxyFactory Addresses

**Trước tiên, phải có addresses trong database:**

```python
# Database: ProxyFactory table
ProxyFactory.objects.create(
    address='0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92',  # ← QUAN TRỌNG!
    initial_block_number=44561378,
    tx_block_number=44561378
)
```

**Nếu không có trong database → Service SẼ KHÔNG lắng nghe!** ❌

---

### Step 2: ProxyFactoryIndexer Khởi Động

**File:** `history/indexers/proxy_factory_indexer.py`

```python
class ProxyFactoryIndexer(EventsIndexer):
    @cached_property
    def contract_events(self) -> list[ContractEvent]:
        """
        Define WHICH events to listen for
        """
        return [
            # V1.1.1: event ProxyCreation(Proxy proxy)
            proxy_factory_v1_1_1_contract.events.ProxyCreation(),
            
            # V1.3.0: event ProxyCreation(GnosisSafeProxy proxy, address singleton)
            proxy_factory_v1_3_0_contract.events.ProxyCreation(),
            
            # V1.4.1: event ProxyCreation(SafeProxy indexed proxy, address singleton)
            proxy_factory_v_1_4_1_contract.events.ProxyCreation(),
        ]
    
    @property
    def database_queryset(self):
        """
        Get addresses FROM DATABASE to monitor
        """
        return ProxyFactory.objects.all()  # ← Lấy từ DB!
```

**Key points:**
- ✅ Support **3 versions** của ProxyCreation event
- ✅ Mỗi version có signature khác nhau
- ✅ Addresses lấy từ **database**, không phải config!

---

### Step 3: Build Event Topics

**File:** `history/indexers/events_indexer.py`

```python
@cached_property
def events_to_listen(self) -> dict[HexStr, list[ContractEvent]]:
    """
    Build dictionary: topic → list of event ABIs
    """
    events_to_listen = {}
    for event in self.contract_events:
        # Convert event ABI to topic hash
        topic = event_abi_to_log_topic(event.abi)
        # "0x4f51faf6c4561ff95f067657e43439f0f856d97c04d9ec9070a6199ad418e235"
        
        events_to_listen.setdefault(topic, []).append(event)
    
    return events_to_listen
```

**Kết quả:**
```python
{
    "0x4f51faf6...": [ProxyCreation_V1_1_1, ProxyCreation_V1_3_0, ProxyCreation_V1_4_1]
}
```

**Giải thích:**
- Cùng 1 event name "ProxyCreation" nhưng có **3 signatures khác nhau**
- Mỗi signature → 1 topic hash khác nhau
- Service sẽ listen cho **TẤT CẢ** các versions

---

### Step 4: Query Blockchain with Filters

**File:** `history/indexers/events_indexer.py`

```python
def _do_node_query(
    self,
    addresses: set[ChecksumAddress],  # ← Từ database!
    from_block_number: int,
    to_block_number: int,
) -> list[LogReceipt]:
    """
    Call eth_getLogs with SPECIFIC filters
    """
    
    # Get all event topics to listen for
    filter_topics = list(self.events_to_listen.keys())
    # ["0x4f51faf6...", "0xabc123..."]
    
    # Build filter parameters
    parameters: FilterParams = {
        "fromBlock": from_block_number,    # 44561378
        "toBlock": to_block_number,        # 44570000
        "topics": [filter_topics],         # ProxyCreation topics
        "address": addresses               # ← CHỈ các addresses trong DB!
    }
    
    # Call RPC
    return self.ethereum_client.w3.eth.get_logs(parameters)
```

**RPC Call thực tế:**
```json
{
  "jsonrpc": "2.0",
  "method": "eth_getLogs",
  "params": [{
    "fromBlock": "0x2A7F5DE",
    "toBlock": "0x2A7F5F0",
    "address": [
      "0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92"  // ← SPECIFIC address
    ],
    "topics": [
      [
        "0x4f51faf6c4561ff95f067657e43439f0f856d97c04d9ec9070a6199ad418e235"  // ← ProxyCreation topic
      ]
    ]
  }],
  "id": 1
}
```

**QUAN TRỌNG:** ⚠️
- ✅ Chỉ query logs từ **addresses có trong database**
- ✅ Chỉ filter events với **topics cụ thể** (ProxyCreation)
- ❌ KHÔNG scan toàn bộ blockchain tìm mọi event trùng tên!

---

### Step 5: Process Returned Logs

```python
def _process_decoded_element(
    self, decoded_element: EventData
) -> SafeContract | None:
    """
    Extract Safe address from ProxyCreation event
    """
    # Event: ProxyCreation(SafeProxy indexed proxy, address singleton)
    contract_address = decoded_element["args"]["proxy"]  # Safe address
    
    if contract_address != NULL_ADDRESS:
        return SafeContract(
            address=contract_address,           # Địa chỉ Safe mới
            ethereum_tx_id=decoded_element["transactionHash"]
        )

def process_elements(self, log_receipts) -> list[SafeContract]:
    """
    Bulk save to database
    """
    safe_contracts = super().process_elements(log_receipts)
    
    if safe_contracts:
        SafeContract.objects.bulk_create(
            safe_contracts,
            ignore_conflicts=True  # Bỏ qua nếu đã tồn tại
        )
    
    return safe_contracts
```

---

## 🎓 So Sánh: Hiểu Lầm vs Thực Tế

### ❌ Hiểu Lầm (SAI):

> "Service lắng nghe BẤT KỲ event nào trên blockchain có tên ProxyCreation"

**Nếu đúng thế:**
- Service sẽ phải scan TOÀN BỘ blockchain
- Sẽ tốn rất nhiều resources
- Sẽ chậm và không khả thi

### ✅ Thực Tế (ĐÚNG):

> "Service chỉ lắng nghe ProxyCreation events từ CÁC ĐỊA CHỈ CỤ THỂ trong database"

**Cách hoạt động:**
```
1. Database có:        ProxyFactory = 0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92
2. Service query:      "Cho tôi logs TỪ 0x88dd1A82... với topic ProxyCreation"
3. Node returns:       [log1, log2, log3] ← Chỉ từ địa chỉ đó!
4. Service process:    Extract Safe addresses → Save to DB
```

**Ưu điểm:**
- ✅ Hiệu quả - chỉ query địa chỉ cần thiết
- ✅ Nhanh - không scan toàn bộ chain
- ✅ Chính xác - chỉ từ ProxyFactory chính thống

---

## 📊 Flow Chart Chi Tiết

```
START
  │
  ├─ 1. Get ProxyFactory addresses from PostgreSQL
  │    └─ Query: SELECT address FROM proxy_factory
  │         Result: ["0x88dd1A82..."]
  │
  ├─ 2. Get last indexed block
  │    └─ Query: SELECT MAX(tx_block_number) FROM proxy_factory
  │         Result: 44561378
  │
  ├─ 3. Build event topic hashes
  │    └─ ProxyCreation V1.1.1 → "0x4f51faf6..."
  │    └─ ProxyCreation V1.3.0 → "0x4f51faf6..."
  │    └─ ProxyCreation V1.4.1 → "0x4f51faf6..."
  │
  ├─ 4. Call eth_getLogs with filters
  │    ├─ address: ["0x88dd1A82..."]    ← SPECIFIC addresses
  │    ├─ topics: [["0x4f51faf6..."]]   ← SPECIFIC topics
  │    ├─ fromBlock: 44561378
  │    └─ toBlock: currentBlock
  │
  ├─ 5. RPC returns matching logs
  │    └─ [
  │         {
  │           address: "0x88dd1A82...",  ← ProxyFactory
  │           topics: ["0x4f51faf6...", "0xNEW_SAFE_ADDRESS..."],
  │           data: "..."
  │         }
  │       ]
  │
  ├─ 6. Decode each log
  │    └─ Extract: proxy address (new Safe)
  │    └─ Extract: singleton address (master copy)
  │
  ├─ 7. Save to database
  │    └─ SafeContract.objects.create(
  │         address=proxy_address,
  │         ethereum_tx_id=tx_hash
  │       )
  │
  └─ 8. Update last indexed block
       └─ ProxyFactory.update(tx_block_number=currentBlock)

REPEAT every X seconds
```

---

## 🔧 Ví Dụ Thực Tế

### Scenario: User tạo Safe mới trên Ronin

**Step 1: User calls ProxyFactory**
```javascript
// User's transaction
ProxyFactory.createProxyWithNonce(
  safeL2Address,     // 0xB764E37F9e5460826897Cd7476b5Ed95cf3929f4
  initializer,
  saltNonce
)
```

**Step 2: ProxyFactory emits event**
```solidity
// Event emitted by ProxyFactory
emit ProxyCreation(
  newSafeProxy,      // 0xABCD1234... ← NEW SAFE ADDRESS!
  safeL2Address      // 0xB764E37F...
)
```

**Step 3: Transaction mined**
```
Block: 44570123
TX Hash: 0xdef456...
ProxyFactory: 0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92
Event: ProxyCreation
```

**Step 4: Service indexer runs (every ~10 seconds)**
```python
# ProxyFactoryIndexer queries:
eth_getLogs({
  address: "0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92",  # Our ProxyFactory
  topics: ["0x4f51faf6..."],                              # ProxyCreation topic
  fromBlock: 44570100,                                    # Last indexed
  toBlock: 44570150                                       # Current block
})

# RPC returns:
[
  {
    address: "0x88dd1A82...",
    topics: [
      "0x4f51faf6...",              # ProxyCreation topic
      "0xABCD1234..."               # New Safe address (indexed param)
    ],
    data: "0xB764E37F..."           # Master copy address
  }
]
```

**Step 5: Service processes event**
```python
# Decode event
proxy_address = "0xABCD1234..."  # From topics[1]
master_copy = "0xB764E37F..."     # From data

# Save to database
SafeContract.objects.create(
  address="0xABCD1234...",
  ethereum_tx_id="0xdef456..."
)
```

**Step 6: Safe now tracked!**
```
Database now has:
- SafeContract: 0xABCD1234...
- master_copy: 0xB764E37F... (SafeL2)
- created_block: 44570123

Service will now:
✅ Index this Safe's transactions
✅ Track balance changes
✅ Monitor multisig operations
```

---

## ❓ FAQs

### Q1: Nếu có contract khác cũng emit ProxyCreation event thì sao?

**A:** Service SẼ KHÔNG thấy nó! Vì:
- ✅ Service chỉ query logs từ addresses trong database
- ✅ Contract khác không có trong ProxyFactory table
- ✅ Logs của nó sẽ không được query

**Example:**
```
ProxyFactory A: 0x88dd1A82... ← Trong DB → Service theo dõi ✅
ProxyFactory B: 0x99ee1B93... ← KHÔNG trong DB → Service BỎ QUA ❌
```

### Q2: Làm sao service biết ProxyFactory address?

**A:** Từ database! Phải add manually hoặc qua setup:

```python
# Option 1: Manual
ProxyFactory.objects.create(address="0x88dd1A82...")

# Option 2: Setup script
python manage.py setup_service

# Option 3: Custom script
python setup_contracts.py
```

### Q3: Nếu thêm ProxyFactory mới sau khi service đã chạy?

**A:** Service sẽ tự động bắt đầu index nó:
```python
# Add new factory
ProxyFactory.objects.create(
  address="0xNEW_FACTORY...",
  initial_block_number=50000000
)

# Next indexer run:
# - Query DB → Find new factory
# - Start indexing từ block 50000000
# - Process all ProxyCreation events từ đó
```

### Q4: Event topic hash được tính như thế nào?

**A:** Từ event signature:

```python
from eth_utils import event_abi_to_log_topic

# Event ABI
event_abi = {
  "type": "event",
  "name": "ProxyCreation",
  "inputs": [
    {"name": "proxy", "type": "address", "indexed": True},
    {"name": "singleton", "type": "address", "indexed": False}
  ]
}

# Calculate topic
topic = event_abi_to_log_topic(event_abi)
# Result: "0x4f51faf6c4561ff95f067657e43439f0f856d97c04d9ec9070a6199ad418e235"

# This is: keccak256("ProxyCreation(address,address)")
```

**Lưu ý:** Indexed parameters ảnh hưởng signature!
```
V1.4.1: ProxyCreation(SafeProxy indexed proxy, address singleton)
        → Topic: keccak256("ProxyCreation(address,address)")
        
V1.1.1: ProxyCreation(Proxy proxy)  # Only 1 param
        → Topic: keccak256("ProxyCreation(address)")
        → DIFFERENT TOPIC!
```

### Q5: Tại sao support nhiều versions của cùng event?

**A:** Safe đã evolve qua nhiều versions:

```python
# V1.1.1 (2019)
event ProxyCreation(Proxy proxy)

# V1.3.0 (2021)
event ProxyCreation(GnosisSafeProxy proxy, address singleton)

# V1.4.1 (2023)
event ProxyCreation(SafeProxy indexed proxy, address singleton)
```

Service phải support TẤT CẢ để:
- ✅ Index old Safes (created with v1.1.1)
- ✅ Index current Safes (created with v1.4.1)
- ✅ Backwards compatibility

---

## ✅ Tóm Tắt

### Cơ Chế Hoạt Động:

1. **Database-Driven:**
   - ProxyFactory addresses lưu trong PostgreSQL
   - Service query DB để biết "listen ở đâu"

2. **Event Topic Filtering:**
   - Calculate event topic hash từ ABI
   - Use topic để filter logs

3. **Address-Specific Queries:**
   - eth_getLogs với `address` parameter
   - Chỉ query logs từ specific addresses

4. **Multi-Version Support:**
   - Support nhiều versions của cùng event
   - Decode theo ABI phù hợp

5. **Auto-Discovery:**
   - Process logs → Extract Safe addresses
   - Save to SafeContract table
   - Continue monitoring those Safes

### Không Phải:

- ❌ Scan toàn bộ blockchain
- ❌ Listen mọi event trùng tên
- ❌ Dùng env vars cho addresses
- ❌ Hardcoded contract addresses

### Là:

- ✅ Query specific addresses từ database
- ✅ Filter by event topics
- ✅ Efficient & scalable
- ✅ Flexible & configurable

---

**Bây giờ bạn hiểu đầy đủ cơ chế hoạt động!** 🎓

