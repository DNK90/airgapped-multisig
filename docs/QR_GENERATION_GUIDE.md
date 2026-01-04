# QR Code Generation Guide

**Service:** `QRCodeService`  
**Location:** `src/features/airgapped-signing/services/qrCodeService.ts`  
**Purpose:** Generate QR codes for Safe transactions

---

## Quick Start

```typescript
import { QRCodeService } from '@/features/airgapped-signing/services'

const qrDataUrl = await QRCodeService.generateTransactionQR(payload, {
  size: 512,
  errorCorrectionLevel: 'M'
})

// Use qrDataUrl in <img src={qrDataUrl} />
```

---

## Features

- ✅ Standard QR code generation (up to 2900 bytes)
- ✅ Size validation (auto-detects if animated QR needed)
- ✅ Multiple error correction levels (L, M, Q, H)
- ✅ PNG export (via data URL)
- ✅ SVG export
- ✅ Configurable size and margin

---

## API Reference

### `generateTransactionQR(payload, options)`

Generate QR code from Safe transaction payload.

**Parameters:**
- `payload: QRPayload` - Transaction data
- `options?: QRGenerationOptions` - Optional configuration

**Returns:** `Promise<string>` - Data URL for QR code image

**Example:**
```typescript
const payload: QRPayload = {
  version: '1.0.0',
  network: 1,
  safe: '0x...',
  transaction: eip712Data,
  metadata: {
    createdAt: Date.now(),
    createdBy: 'Safe Wallet Web'
  }
}

const qrCode = await QRCodeService.generateTransactionQR(payload)
```

---

### `needsAnimatedQR(payload)`

Check if payload requires animated QR (UR encoding).

**Parameters:**
- `payload: QRPayload`

**Returns:** `boolean` - true if size > 2900 bytes

**Example:**
```typescript
if (QRCodeService.needsAnimatedQR(payload)) {
  // Use UR encoding (animated QR)
} else {
  // Use standard QR
}
```

---

### `generateSVG(payload, options)`

Generate QR code as SVG string.

**Returns:** `Promise<string>` - SVG markup

**Example:**
```typescript
const svg = await QRCodeService.generateSVG(payload)
// Download or display SVG
```

---

## Configuration Options

```typescript
interface QRGenerationOptions {
  size?: number                      // default: 512
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H'  // default: 'M'
  margin?: number                    // default: 4
}
```

### Error Correction Levels

- **L (Low):** ~7% error correction
- **M (Medium):** ~15% error correction (recommended)
- **Q (Quartile):** ~25% error correction
- **H (High):** ~30% error correction

Higher levels = larger QR codes but more robust scanning.

---

## Size Limits

**Standard QR:** Maximum 2900 bytes
- If payload > 2900 bytes → error thrown
- Recommendation: Use animated QR (UR format) for large payloads

**Typical Sizes:**
- Simple ETH transfer: ~600-800 bytes
- ERC20 transfer: ~700-900 bytes
- Complex contract call: ~1000-2000 bytes
- With metadata: +100-200 bytes

---

## Display Component

Use `QRCodeDisplay` component for easy integration:

```typescript
import { QRCodeDisplay } from '@/features/airgapped-signing/components/QRCodeDisplay'

<QRCodeDisplay 
  payload={qrPayload}
  size={400}
  title="Scan to Sign"
  showExport={true}
/>
```

**Features:**
- ✅ Renders QR code
- ✅ Shows metadata (network, Safe address, size)
- ✅ Export as PNG
- ✅ Export as SVG
- ✅ Copy data to clipboard
- ✅ User instructions

---

## Integration with React Hook

Use `useQRCodeGeneration` for state management:

```typescript
import { useQRCodeGeneration } from '@/features/airgapped-signing/hooks/useQRCodeGeneration'

const MyComponent = () => {
  const { qrPayload, isGenerating, error, generateQR } = useQRCodeGeneration()

  const handleGenerate = async () => {
    const safeTx = {
      to: '0x...',
      value: '1500000000000000000',
      data: '0x',
      operation: 0,
      safeTxGas: '0',
      baseGas: '0',
      gasPrice: '0',
      gasToken: ethers.ZeroAddress,
      refundReceiver: ethers.ZeroAddress,
      nonce: 5
    }

    await generateQR(safeTx, chainId, safeAddress)
  }

  return (
    <>
      <button onClick={handleGenerate} disabled={isGenerating}>
        {isGenerating ? 'Generating...' : 'Generate QR'}
      </button>
      
      {error && <div>Error: {error}</div>}
      
      {qrPayload && <QRCodeDisplay payload={qrPayload} />}
    </>
  )
}
```

---

## Complete Workflow Example

```typescript
// 1. Create transaction
const txData = TransactionBuilderService.encodeSimpleTransfer({
  recipient: '0x...',
  amount: '1.5'
})

// 2. Create Safe transaction
const safeTx: SafeTxData = {
  ...txData,
  safeTxGas: '0',
  baseGas: '0',
  gasPrice: '0',
  gasToken: ethers.ZeroAddress,
  refundReceiver: ethers.ZeroAddress,
  nonce: 5
}

// 3. Create EIP-712 data
const eip712Data = EIP712Service.createEIP712Data(
  chainId,
  safeAddress,
  safeTx
)

// 4. Create QR payload
const payload: QRPayload = {
  version: '1.0.0',
  network: chainId,
  safe: safeAddress,
  transaction: eip712Data,
  metadata: {
    createdAt: Date.now(),
    createdBy: 'Safe Wallet Web'
  }
}

// 5. Check size
if (QRCodeService.needsAnimatedQR(payload)) {
  console.warn('Payload too large, need animated QR')
  // TODO: Implement UR encoding
} else {
  // 6. Generate QR
  const qrCode = await QRCodeService.generateTransactionQR(payload, {
    size: 512,
    errorCorrectionLevel: 'M'
  })
  
  // 7. Display
  setQRDataUrl(qrCode)
}
```

---

## Export Functions

### Export as PNG

```typescript
// In QRCodeDisplay component
const handleExportPNG = () => {
  const canvas = document.createElement('canvas')
  // ... render SVG to canvas
  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `safe-tx-${Date.now()}.png`
    a.click()
  })
}
```

### Export as SVG

```typescript
const handleExportSVG = async () => {
  const svg = await QRCodeService.generateSVG(payload)
  const blob = new Blob([svg], { type: 'image/svg+xml' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `safe-tx-${Date.now()}.svg`
  a.click()
}
```

---

## Error Handling

```typescript
try {
  const qr = await QRCodeService.generateTransactionQR(payload)
} catch (error) {
  if (error.message.includes('too large')) {
    // Payload > 2900 bytes
    // Switch to animated QR (UR format)
  } else {
    // Other errors (encoding failed, etc.)
    console.error('QR generation failed:', error)
  }
}
```

---

## Performance

**Generation Time:**
- Standard QR: ~10-50ms
- Large payloads (2000+ bytes): ~50-100ms

**Optimization Tips:**
- Cache QR codes when possible
- Use lower error correction for smaller QR codes
- Debounce generation in real-time scenarios

---

## Future: Animated QR (UR Format)

For payloads > 2900 bytes, use UR encoding:
- Split data into multiple frames
- Display as animated QR sequence
- Airgapped device reassembles frames

**Status:** Planned for later milestone
**Library:** @ngraveio/bc-ur or similar

---

## Testing

```typescript
import { demoSimpleTransfer } from '@/features/airgapped-signing/demo/qrGenerationDemo'

await demoSimpleTransfer()
// Logs:
// - Transaction data
// - EIP-712 hash
// - QR code generated
// - Payload size
```

---

## TypeScript Types

```typescript
interface QRPayload {
  version: string
  network: number
  safe: string
  transaction: SafeEIP712Data
  metadata?: {
    createdAt: number
    createdBy: string
    description?: string
  }
}

interface QRGenerationOptions {
  size?: number
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H'
  margin?: number
}
```

---

**Last Updated:** January 2, 2026  
**Version:** 1.0.0

