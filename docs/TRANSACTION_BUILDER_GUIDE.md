# Transaction Builder Usage Guide

**Component:** `TransactionBuilder`  
**Location:** `src/features/airgapped-signing/components/TransactionBuilder/`  
**Purpose:** Create Safe transactions manually (ETH transfers or contract calls)

---

## Quick Start

```typescript
import { TransactionBuilder } from '@/features/airgapped-signing/components/TransactionBuilder'

<TransactionBuilder 
  onTransactionCreated={(txData) => {
    console.log('Transaction:', txData)
    // { to, value, data, operation }
  }} 
/>
```

---

## Features

### 1. Simple ETH Transfer
- Input recipient address (validated)
- Input amount in ETH (auto-converts to wei)
- Click "Create Transfer Transaction"

### 2. Contract Interaction
- Input contract address
- Paste contract ABI (JSON format)
- Select function from dropdown (auto-generated)
- Fill parameters (inputs auto-generated based on ABI)
- Support for payable functions

---

## API Reference

### TransactionBuilderService

#### `encodeSimpleTransfer(data)`
```typescript
const tx = TransactionBuilderService.encodeSimpleTransfer({
  recipient: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
  amount: '1.5' // ETH
})
// Returns: { to, value, data: '0x', operation: 0 }
```

#### `encodeContractCall(data)`
```typescript
const tx = TransactionBuilderService.encodeContractCall({
  contractAddress: '0xUSDC...',
  abi: '[{"type":"function"...}]',
  functionName: 'transfer',
  parameters: ['0x...', '1000000']
})
// Returns: { to, value, data: '0xa9059cbb...', operation: 0 }
```

#### `parseFunctions(abi)`
```typescript
const functions = TransactionBuilderService.parseFunctions(abiJson)
// Returns: [{ name, inputs, stateMutability }]
```

---

## Examples

### Example 1: Send 1.5 ETH
```typescript
const txData = TransactionBuilderService.encodeSimpleTransfer({
  recipient: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
  amount: '1.5'
})
```

### Example 2: USDC Transfer
```typescript
const erc20Abi = JSON.stringify([{
  type: 'function',
  name: 'transfer',
  inputs: [
    { name: 'recipient', type: 'address' },
    { name: 'amount', type: 'uint256' }
  ]
}])

const txData = TransactionBuilderService.encodeContractCall({
  contractAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  abi: erc20Abi,
  functionName: 'transfer',
  parameters: [
    '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
    '1000000' // 1 USDC (6 decimals)
  ]
})
```

---

## Error Handling

The service validates:
- ✅ Address format (checksum validation)
- ✅ Amount parsing (must be valid number)
- ✅ ABI format (valid JSON)
- ✅ Function existence in ABI
- ✅ Parameter encoding

Error messages are user-friendly:
- "Invalid recipient address"
- "Invalid amount format"
- "Function 'xyz' not found in ABI"
- etc.

---

## UI Behavior

### Simple Transfer Mode
1. User enters address → real-time validation
2. User enters amount → validates number format
3. Click create → encodes transaction
4. Calls `onTransactionCreated` callback

### Contract Interaction Mode
1. User enters contract address → validates
2. User pastes ABI → parses and extracts functions
3. Dropdown populates with available functions
4. User selects function → parameter inputs auto-generate
5. User fills parameters → validates types
6. Click create → encodes contract call
7. Calls `onTransactionCreated` callback

---

## Integration with Workflow

The Transaction Builder is used in the airgapped-builder page:

**Step 1: Build Transaction**
```typescript
<TransactionBuilder onTransactionCreated={handleTransactionCreated} />
```

**Step 2: Review**
- Display transaction details
- User confirms

**Step 3: Generate QR**
- Convert to Safe transaction format
- Generate QR code

---

## TypeScript Types

```typescript
interface SimpleTransferData {
  recipient: string
  amount: string // in ETH
}

interface ContractCallData {
  contractAddress: string
  abi: string // JSON
  functionName: string
  parameters: unknown[]
  value?: string
}

interface EncodedTransactionData {
  to: string
  value: string // in wei
  data: string
  operation: number
}
```

---

## Testing

Run demo:
```typescript
import { demoSimpleTransfer, demoERC20Transfer } from '@/features/airgapped-signing/demo/qrGenerationDemo'

await demoSimpleTransfer()
await demoERC20Transfer()
```

---

**Last Updated:** January 2, 2026  
**Version:** 1.0.0

