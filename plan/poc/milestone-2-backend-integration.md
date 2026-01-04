# Milestone 2: Backend Integration Testing

**Goal:** Verify backend APIs are ready for airgapped workflow

**Duration:** 3-5 days

**Status:** 🔲 Not Started

**Prerequisites:** Milestone 1 completed

---

## 📋 Overview

Test and verify that all backend APIs work correctly for the airgapped signing workflow. Ensure EIP-712 signature submission and aggregation works properly.

---

## ✅ Checklist

### Phase 1: API Endpoint Testing

- [ ] **Test Safe creation API**
  ```bash
  # Get Safe info
  curl http://localhost:8000/api/v1/safes/{SAFE_ADDRESS}/
  
  # Should return Safe details (owners, threshold, nonce)
  ```

- [ ] **Test multisig transaction creation**
  ```bash
  curl -X POST http://localhost:8000/api/v1/safes/{SAFE_ADDRESS}/multisig-transactions/ \
    -H "Content-Type: application/json" \
    -d '{
      "to": "0x...",
      "value": "1000000000000000000",
      "data": "0x",
      "operation": 0,
      "safeTxGas": "0",
      "baseGas": "0",
      "gasPrice": "0",
      "gasToken": "0x0000000000000000000000000000000000000000",
      "refundReceiver": "0x0000000000000000000000000000000000000000",
      "nonce": 0,
      "contractTransactionHash": "0x...",
      "sender": "0x...",
      "signature": "0x...",
      "origin": "Test"
    }'
  ```

- [ ] **Verify transaction created**
  ```bash
  curl http://localhost:8000/api/v1/multisig-transactions/{SAFE_TX_HASH}/
  ```

- [ ] **Test getting pending transactions**
  ```bash
  curl http://localhost:8000/api/v1/safes/{SAFE_ADDRESS}/multisig-transactions/\?executed=false
  ```

---

### Phase 2: EIP-712 Signature Testing

- [ ] **Check Safe contract version first**
  ```javascript
  // Check Safe version deployed on Ronin Saigon
  const version = await safeContract.VERSION()
  console.log('Safe version:', version)
  // v1.2.0 → domain has NO chainId
  // v1.3.0+ → domain has chainId (RECOMMENDED)
  ```

- [ ] **Generate test EIP-712 signature**
  - [ ] Create test script using ethers.js
  - [ ] Generate valid EIP-712 signature
  - [ ] Document signature format

  ```javascript
  // test-eip712-signature.js
  const { ethers } = require('ethers')
  
  // IMPORTANT: Domain format depends on Safe version!
  // For Safe v1.3.0+ (RECOMMENDED - includes chainId for replay protection)
  const domain = {
    chainId: 2021, // Ronin Saigon Testnet
    verifyingContract: SAFE_ADDRESS
  }
  
  // For Safe v1.2.0 (Legacy - NO chainId)
  // const domain = {
  //   verifyingContract: SAFE_ADDRESS  // Only this field
  // }
  
  const types = {
    SafeTx: [
      { name: 'to', type: 'address' },
      { name: 'value', type: 'uint256' },
      { name: 'data', type: 'bytes' },
      { name: 'operation', type: 'uint8' },
      { name: 'safeTxGas', type: 'uint256' },
      { name: 'baseGas', type: 'uint256' },
      { name: 'gasPrice', type: 'uint256' },
      { name: 'gasToken', type: 'address' },
      { name: 'refundReceiver', type: 'address' },
      { name: 'nonce', type: 'uint256' }
    ]
  }
  
  const message = {
    to: '0x...',
    value: '1000000000000000000',
    // ... all fields
  }
  
  const signer = new ethers.Wallet(PRIVATE_KEY)
  const signature = await signer._signTypedData(domain, types, message)
  console.log('Signature:', signature)
  ```

- [ ] **Run signature generation script**
  ```bash
  node test-eip712-signature.js
  ```

- [ ] **Verify domain separator matches contract**
  ```javascript
  // Calculate domain separator
  const calculatedDomain = ethers.utils._TypedDataEncoder.hashDomain(domain)
  
  // Get from contract
  const contractDomain = await safeContract.domainSeparator()
  
  // MUST match!
  if (calculatedDomain !== contractDomain) {
    throw new Error('Domain separator mismatch! Check Safe version and chainId!')
  }
  console.log('✓ Domain separator verified')
  ```

- [ ] **Verify signature format**
  - [ ] Check length (132 chars with 0x)
  - [ ] Verify it's valid hex
  - [ ] Extract r, s, v components

---

### Phase 3: Signature Submission Testing

- [ ] **Submit signature to Transaction Service**
  ```bash
  curl -X POST http://localhost:8000/api/v1/multisig-transactions/{SAFE_TX_HASH}/confirmations/ \
    -H "Content-Type: application/json" \
    -d '{
      "signature": "0x..."
    }'
  ```

- [ ] **Verify signature accepted**
  - [ ] Check response: 201 Created
  - [ ] No error messages

- [ ] **Get transaction with signatures**
  ```bash
  curl http://localhost:8000/api/v1/multisig-transactions/{SAFE_TX_HASH}/
  ```

- [ ] **Verify signature appears in confirmations**
  - [ ] Check confirmations array
  - [ ] Verify signer address
  - [ ] Check signature value

---

### Phase 4: Multi-Signature Aggregation

- [ ] **Submit second owner signature**
  - [ ] Generate signature from owner 2
  - [ ] Submit via API
  - [ ] Verify both signatures stored

- [ ] **Check threshold status**
  ```bash
  curl http://localhost:8000/api/v1/multisig-transactions/{SAFE_TX_HASH}/
  # Check: confirmations count vs confirmationsRequired
  ```

- [ ] **Verify transaction ready to execute**
  - [ ] confirmations >= threshold
  - [ ] isExecuted = false
  - [ ] All signatures valid

---

### Phase 5: Signature Validation Testing

- [ ] **Test invalid signature rejection**
  ```bash
  # Submit invalid signature
  curl -X POST http://localhost:8000/api/v1/multisig-transactions/{SAFE_TX_HASH}/confirmations/ \
    -H "Content-Type: application/json" \
    -d '{"signature": "0xinvalid"}'
  
  # Should return error
  ```

- [ ] **Test duplicate signature rejection**
  ```bash
  # Submit same signature twice
  # Should return 409 Conflict
  ```

- [ ] **Test non-owner signature rejection**
  ```bash
  # Generate signature from non-owner address
  # Should return error
  ```

---

### Phase 6: Transaction History API

- [ ] **Get all transactions**
  ```bash
  curl http://localhost:8000/api/v1/safes/{SAFE_ADDRESS}/all-transactions/
  ```

- [ ] **Filter by executed status**
  ```bash
  # Executed only
  curl http://localhost:8000/api/v1/safes/{SAFE_ADDRESS}/all-transactions/\?executed=true
  
  # Pending only
  curl http://localhost:8000/api/v1/safes/{SAFE_ADDRESS}/all-transactions/\?executed=false
  ```

- [ ] **Pagination testing**
  ```bash
  curl http://localhost:8000/api/v1/safes/{SAFE_ADDRESS}/all-transactions/\?limit=10\&offset=0
  ```

---

### Phase 7: Client Gateway API Testing

- [ ] **Test Safe info via Gateway**
  ```bash
  curl http://localhost:8000/cgw/v1/chains/2021/safes/{SAFE_ADDRESS}
  ```

- [ ] **Test transaction queue**
  ```bash
  curl http://localhost:8000/cgw/v1/chains/2021/safes/{SAFE_ADDRESS}/transactions/queued
  ```

- [ ] **Test transaction history**
  ```bash
  curl http://localhost:8000/cgw/v1/chains/2021/safes/{SAFE_ADDRESS}/transactions/history
  ```

- [ ] **Verify data format matches UI expectations**

---

### Phase 8: Error Handling Testing

- [ ] **Test error responses**
  
  **Missing required fields:**
  ```bash
  curl -X POST http://localhost:8000/api/v1/multisig-transactions/{SAFE_TX_HASH}/confirmations/ \
    -H "Content-Type: application/json" \
    -d '{}'
  # Should return 400 Bad Request
  ```

  **Invalid Safe address:**
  ```bash
  curl http://localhost:8000/api/v1/safes/0xinvalid/
  # Should return 404 Not Found
  ```

  **Invalid transaction hash:**
  ```bash
  curl http://localhost:8000/api/v1/multisig-transactions/0xinvalid/
  # Should return 404 Not Found
  ```

- [ ] **Document error codes**
  - [ ] 400: Bad Request
  - [ ] 404: Not Found
  - [ ] 409: Conflict (duplicate signature)
  - [ ] 422: Unprocessable Entity (invalid signature)

---

### Phase 9: Performance Testing

- [ ] **Test API response times**
  ```bash
  # Measure response time
  time curl http://localhost:8000/api/v1/safes/{SAFE_ADDRESS}/
  ```

- [ ] **Benchmark endpoints**
  - [ ] Get Safe info: < 200ms
  - [ ] Get transactions: < 500ms
  - [ ] Submit signature: < 300ms

- [ ] **Test concurrent requests**
  ```bash
  # Use ab (Apache Bench)
  ab -n 100 -c 10 http://localhost:8000/cfg/api/v1/chains/
  ```

---

### Phase 10: Integration Scripts

- [ ] **Create test automation scripts**

  **Script 1: Create Safe**
  ```bash
  # scripts/test-create-safe.sh
  #!/bin/bash
  SAFE_ADDRESS="0x..."
  curl http://localhost:8000/api/v1/safes/$SAFE_ADDRESS/
  ```

  **Script 2: Propose Transaction**
  ```bash
  # scripts/test-propose-tx.sh
  # Full curl command to propose transaction
  ```

  **Script 3: Submit Signatures**
  ```bash
  # scripts/test-submit-signatures.sh
  # Submit multiple signatures and verify threshold
  ```

- [ ] **Run all test scripts**
  ```bash
  bash scripts/test-create-safe.sh
  bash scripts/test-propose-tx.sh
  bash scripts/test-submit-signatures.sh
  ```

---

## 📊 Verification Checklist

- [ ] Can create multisig transaction via API
- [ ] Can submit EIP-712 signatures
- [ ] Signatures are validated correctly
- [ ] Invalid signatures rejected
- [ ] Multiple signatures aggregated
- [ ] Threshold logic works
- [ ] Transaction history accurate
- [ ] Client Gateway returns correct data
- [ ] Error handling works
- [ ] Performance acceptable

---

## 🎯 Success Criteria

- ✅ All API endpoints respond correctly
- ✅ EIP-712 signatures accepted
- ✅ Multi-signature aggregation works
- ✅ Threshold detection accurate
- ✅ Invalid inputs rejected properly
- ✅ Response times < 500ms
- ✅ No data inconsistencies

---

## 📝 Deliverables

- [ ] **API test scripts**
  - Create, propose, sign, execute scripts
  
- [ ] **Test documentation**
  - API endpoint reference
  - Request/response examples
  - Error codes documented
  
- [ ] **Performance benchmarks**
  - Response time measurements
  - Throughput statistics
  
- [ ] **Integration test suite**
  - Automated test scripts
  - Can run end-to-end tests

---

## ⏭️ Next Steps

Once this milestone is complete, proceed to:
**Milestone 3: UI QR Features Implementation**

---

## 📚 References

- [Transaction Service API Docs](https://safe-transaction-mainnet.safe.global/)
- [EIP-712 Specification](https://eips.ethereum.org/EIPS/eip-712)
- [ethers.js Documentation](https://docs.ethers.org/)

---

**Status Updated:** `__________`  
**Completed By:** `__________`

