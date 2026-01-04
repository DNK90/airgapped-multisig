# Airgapped Signing Feature

This feature enables airgapped transaction signing via QR codes for Safe multisig wallets.

## Structure

- `components/` - React components for UI
  - `TransactionBuilder/` - ✅ Manual transaction creation with ABI support
  - `QRCodeDisplay/` - ✅ Display QR codes for transactions
  - `AnimatedQRDisplay/` - Display animated QR codes for large transactions
  - `QRCodeScanner/` - Scan QR codes (file upload)
  - `AnimatedQRScanner/` - Scan animated QR codes
  - `SignatureCollector/` - Collect signatures for multi-sig
- `hooks/` - React hooks for state management
  - `useQRCodeGeneration.ts` - ✅ QR code generation hook
- `services/` - Business logic and external integrations
  - `eip712Service.ts` - ✅ EIP-712 signing utilities
  - `qrCodeService.ts` - ✅ QR code generation
  - `transactionBuilderService.ts` - ✅ Transaction encoding
- `types/` - TypeScript type definitions
  - `eip712.ts` - ✅ EIP-712 types
  - `qrData.ts` - ✅ QR payload types
- `utils/` - Helper functions
- `poc/` - Proof of concept components
- `demo/` - ✅ Demo scripts for testing

## Development Status

**Milestone 1:** ✅ Foundation setup complete
- ✅ Dependencies installed
- ✅ Directory structure created
- ✅ POC components working
- ✅ Type definitions complete

**Milestone 2:** ✅ QR Code Generation complete
- ✅ Transaction Builder component (simple + contract modes)
- ✅ QR Code Display component with export
- ✅ QR Code generation service
- ✅ Transaction encoding service
- ✅ Integrated workflow page
- ✅ Demo scripts

**Milestone 3:** 📋 QR Code Scanning (next)
- QR Scanner component
- Signature parsing
- Camera integration

## Quick Start

### 1. Access the Transaction Builder Page

Navigate to `/airgapped-builder` in your browser to access the complete workflow.

### 2. Create a Transaction

Choose between:
- **Simple Transfer:** Send ETH to an address
- **Contract Interaction:** Call any contract function with ABI

### 3. Configure Safe

Enter your Safe address, chain ID, and nonce.

### 4. Generate QR Code

Click "Generate QR Code" to create a QR code for your airgapped device.

### 5. Export QR Code

Export as PNG or SVG to share with your airgapped signing device.

## API Examples

### Simple Transfer

```typescript
import { TransactionBuilderService } from './services/transactionBuilderService'

const txData = TransactionBuilderService.encodeSimpleTransfer({
  recipient: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
  amount: '1.5', // ETH
})
// Returns: { to, value, data, operation }
```

### Contract Call

```typescript
import { TransactionBuilderService } from './services/transactionBuilderService'

const txData = TransactionBuilderService.encodeContractCall({
  contractAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  abi: erc20AbiJson,
  functionName: 'transfer',
  parameters: ['0x...', '1000000'],
})
```

### Generate QR Code

```typescript
import { useQRCodeGeneration } from './hooks/useQRCodeGeneration'

const { qrPayload, generateQR } = useQRCodeGeneration()

await generateQR(safeTx, chainId, safeAddress)
```

## Testing

Run the demo script to test all functionality:

```typescript
import { runAllDemos } from './demo/qrGenerationDemo'

await runAllDemos()
```

## Documentation

See `/plan/refactor_web/MILESTONE_2_COMPLETE.md` for detailed implementation documentation.

