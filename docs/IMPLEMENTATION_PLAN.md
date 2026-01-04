---
sidebar_position: 1
title: Implementation Plan - Technical Details
---

# 🎯 IMPLEMENTATION PLAN - Technical Implementation

## 📋 Executive Summary

**Objective:** Deploy Safe multisig infrastructure with airgapped wallet support for Ethereum and EVM chains.

**Key Technical Decisions:**
- ✅ Reuse 100% of Safe infrastructure (no backend modifications)
- ✅ Use EIP-712 standard for signing (supported by all wallets)
- ✅ Only UI modifications needed (QR code generation/scanning)
- ✅ Use existing hardware wallets (Keystone, Ledger, AirGap)

---

## 🏗️ PART 1: INFRASTRUCTURE SERVICES

### Core Services (REQUIRED) - 6 Services

#### 1. safe-infrastructure
**Repository:** `safe-infrastructure`  
**Technology:** Docker Compose  
**Purpose:** Orchestrate all services

**Configuration:**
```bash
cd safe-infrastructure
cp .env.sample .env
```

**Edit `.env`:**
```bash
# Ethereum RPC endpoint
RPC_NODE_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY

# Or self-hosted node
# RPC_NODE_URL=http://ethereum-node:8545

# Additional chains (optional)
ARBITRUM_RPC_URL=https://arb-mainnet.g.alchemy.com/v2/YOUR_KEY
OPTIMISM_RPC_URL=https://opt-mainnet.g.alchemy.com/v2/YOUR_KEY
POLYGON_RPC_URL=https://polygon-mainnet.g.alchemy.com/v2/YOUR_KEY

# Service configuration
REVERSE_PROXY_PORT=8000
NGINX_ENVSUBST_OUTPUT_DIR=/etc/nginx

# Service versions
TXS_VERSION=latest
CFG_VERSION=latest
CGW_VERSION=latest
UI_VERSION=latest
EVENTS_VERSION=latest
```

**Start services:**
```bash
docker-compose up -d
```

**Verify:**
```bash
docker-compose ps
# All services should be "Up"

curl http://localhost:8000/cfg/api/v1/chains/
# Should return chain configurations
```

**Modifications needed:** ❌ NONE (only configuration)

---

#### 2. safe-transaction-service
**Repository:** `safe-transaction-service`  
**Technology:** Django, Python, PostgreSQL, Redis, Celery  
**Purpose:** Core backend - transaction indexing and signature storage

**Key responsibilities:**
- Index Safe creation events from blockchain
- Track pending transactions
- Store signatures from owners
- Aggregate signatures when threshold met
- Provide REST API for Safe operations

**API Endpoints (used by UI):**
```
POST   /api/v1/safes/                          # Create Safe tracking
GET    /api/v1/safes/{address}/                # Get Safe info
POST   /api/v1/safes/{address}/multisig-transactions/  # Propose transaction
GET    /api/v1/multisig-transactions/{safeTxHash}/     # Get transaction
POST   /api/v1/multisig-transactions/{safeTxHash}/confirmations/  # Submit signature
GET    /api/v1/safes/{address}/all-transactions/      # Get transaction history
```

**Configuration:**
```python
# settings/base.py (already configured)
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.environ.get('POSTGRES_NAME', 'postgres'),
        'USER': os.environ.get('POSTGRES_USER', 'postgres'),
        # ...
    }
}

REDIS_URL = os.environ.get('REDIS_URL', 'redis://redis:6379/0')
CELERY_BROKER_URL = REDIS_URL
```

**Modifications needed:** ❌ NONE

**Why no modifications:**
- Already supports offline signing
- Signature submission is wallet-agnostic
- EIP-712 signatures are standard Ethereum signatures
- No need to know where signature came from

---

#### 3. safe-client-gateway
**Repository:** `safe-client-gateway`  
**Technology:** NestJS, TypeScript, Redis  
**Purpose:** API gateway - aggregate and cache data for UI

**Key responsibilities:**
- Proxy requests between UI and Transaction Service
- Aggregate data from multiple sources
- Cache responses
- Format data for UI consumption

**Configuration:**
```typescript
// config/configuration.ts
export default () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
  },
  safeTransaction: {
    baseUri: process.env.TRANSACTION_SERVICE_URL || 'http://localhost:8000',
  },
  // ...
})
```

**Modifications needed:** ❌ NONE

---

#### 4. safe-wallet-monorepo ⚠️ UI MODIFICATIONS NEEDED
**Repository:** `safe-wallet-monorepo`  
**Technology:** Next.js, React, TypeScript  
**Purpose:** Web UI for Safe interaction

**Current features:**
- Create Safe
- Propose transactions
- Sign with MetaMask/WalletConnect
- Execute transactions
- View transaction history

**Required modifications:** See PART 2 below

---

#### 5. safe-deployments
**Repository:** `safe-deployments`  
**Technology:** JSON files  
**Purpose:** Contract addresses and ABIs per chain

**Structure:**
```
safe-deployments/
├── src/
│   ├── assets/
│   │   ├── v1.4.1/
│   │   │   ├── safe.json              # Safe contract ABI + addresses
│   │   │   ├── safe_l2.json           # Safe L2 optimized
│   │   │   ├── safe_proxy_factory.json
│   │   │   ├── multi_send.json
│   │   │   └── ...
│   │   └── ...
```

**Usage in UI:**
```typescript
import { getProxyFactoryDeployment } from '@safe-global/safe-deployments'

const deployment = getProxyFactoryDeployment({ network: '1' }) // Mainnet
const factoryAddress = deployment?.networkAddresses['1']
const factoryAbi = deployment?.abi
```

**Modifications needed:** ❌ NONE

---

#### 6. safe-config-service
**Repository:** `safe-config-service`  
**Technology:** Django, Python  
**Purpose:** Chain metadata and configuration

**Chain configuration example:**
```python
# Add custom chain
CHAINS = {
    '1': {
        'chainId': '1',
        'chainName': 'Ethereum',
        'shortName': 'eth',
        'rpcUri': {
            'authentication': 'API_KEY_PATH',
            'value': 'https://eth-mainnet.g.alchemy.com/v2/'
        },
        'blockExplorerUriTemplate': {
            'address': 'https://etherscan.io/address/{{address}}',
            'txHash': 'https://etherscan.io/tx/{{txHash}}',
        },
        'nativeCurrency': {
            'name': 'Ether',
            'symbol': 'ETH',
            'decimals': 18,
        },
        'transactionService': 'https://safe-transaction-mainnet.safe.global',
        # ...
    }
}
```

**Modifications needed:** ⚠️ Only to add new chains (optional)

---

### Optional Services

#### 7. safe-events-service (Optional)
**Purpose:** Webhook delivery and notifications  
**When to use:** Need to notify external systems of Safe events

**Configuration:**
```python
# Configure webhooks
WEBHOOK_URL = 'https://your-server.com/webhooks/safe'
EVENTS_TO_SUBSCRIBE = [
    'PENDING_TRANSACTION',
    'EXECUTED_TRANSACTION',
    'INCOMING_ETHER',
    'SAFE_CREATED',
]
```

#### 8. safe-decoder-service (Optional)
**Purpose:** Decode transaction data for human-readable display  
**When to use:** Want to show method names and parameters in UI

---

## 🛠️ PART 2: UI MODIFICATIONS (DETAILED)

### Overview
Only the UI needs modifications to support airgapped workflow via QR codes.

### Dependencies to Add

**Package.json:**
```json
{
  "dependencies": {
    "qrcode": "^1.5.3",
    "@ethersproject/hash": "^5.7.0",
    "@zxing/library": "^0.20.0",
    "qr-scanner": "^1.4.2"
  }
}
```

**Installation:**
```bash
cd safe-wallet-monorepo
pnpm add qrcode @ethersproject/hash @zxing/library qr-scanner
```

---

### Modification 1: Generate EIP-712 QR Code

**File:** `apps/web/src/components/tx/SignTransaction/index.tsx`

**Add new component:**
```typescript
import { useState } from 'react'
import { Button, Dialog, DialogContent, DialogTitle, Typography, Box } from '@mui/material'
import QRCode from 'qrcode'
import { _TypedDataEncoder } from '@ethersproject/hash'
import type { SafeTransaction } from '@safe-global/safe-core-sdk-types'

interface EIP712Data {
  types: {
    SafeTx: Array<{ name: string; type: string }>
  }
  domain: {
    chainId: number
    verifyingContract: string
  }
  primaryType: string
  message: Record<string, any>
}

export function AirgappedSignButton({ safeTx }: { safeTx: SafeTransaction }) {
  const [qrModalOpen, setQrModalOpen] = useState(false)
  const [qrDataURL, setQrDataURL] = useState<string>()

  const generateEIP712QR = async () => {
    // Create EIP-712 typed data structure
    const eip712Data: EIP712Data = {
      types: {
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
      },
      domain: {
        chainId: safeTx.data.chainId,
        verifyingContract: safeTx.data.safe
      },
      primaryType: 'SafeTx',
      message: {
        to: safeTx.data.to,
        value: safeTx.data.value,
        data: safeTx.data.data,
        operation: safeTx.data.operation,
        safeTxGas: safeTx.data.safeTxGas,
        baseGas: safeTx.data.baseGas,
        gasPrice: safeTx.data.gasPrice,
        gasToken: safeTx.data.gasToken,
        refundReceiver: safeTx.data.refundReceiver,
        nonce: safeTx.data.nonce
      }
    }

    // Generate QR code
    const qrData = JSON.stringify(eip712Data)
    const dataURL = await QRCode.toDataURL(qrData, {
      errorCorrectionLevel: 'H',
      width: 512,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    })

    setQrDataURL(dataURL)
    setQrModalOpen(true)
  }

  return (
    <>
      <Button
        variant="outlined"
        onClick={generateEIP712QR}
        startIcon={<span>🔐</span>}
      >
        Sign with Airgapped Device
      </Button>

      <Dialog
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Scan with Airgapped Device
        </DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', py: 2 }}>
            {qrDataURL && (
              <img
                src={qrDataURL}
                alt="Transaction QR Code"
                style={{ maxWidth: '100%', height: 'auto' }}
              />
            )}
          </Box>
          
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Instructions:
          </Typography>
          <ol>
            <li>Open your airgapped wallet (Keystone, AirGap, etc.)</li>
            <li>Scan this QR code with the device camera</li>
            <li>Review the transaction details carefully</li>
            <li>Sign the transaction on your airgapped device</li>
            <li>Return here to import the signature</li>
          </ol>
        </DialogContent>
      </Dialog>
    </>
  )
}
```

**Integration in SignTransaction component:**
```typescript
// In existing SignTransaction component
export function SignTransaction({ txId }: { txId: string }) {
  // ...existing code...

  return (
    <Box>
      {/* Existing sign buttons */}
      <WalletButton onClick={signWithWallet}>
        Sign with Wallet
      </WalletButton>

      {/* NEW: Airgapped sign button */}
      <AirgappedSignButton safeTx={safeTx} />

      {/* ...existing code... */}
    </Box>
  )
}
```

---

### Modification 2: Import Signature from QR

**File:** `apps/web/src/components/tx/SignTransaction/ImportSignature.tsx` (NEW)

**Create component:**
```typescript
import { useState } from 'react'
import { Button, Dialog, DialogContent, DialogTitle, Alert, Box } from '@mui/material'
import { BrowserQRCodeReader } from '@zxing/library'
import { useSafeSDK } from '@/hooks/useSafeSDK'
import { useCurrentSafe } from '@/hooks/useCurrentSafe'

interface SignatureData {
  signature: string
  signer: string
}

export function ImportSignatureButton({ safeTxHash }: { safeTxHash: string }) {
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState<string>()
  const { safe } = useCurrentSafe()
  const sdk = useSafeSDK()

  const startScanning = async () => {
    setScanning(true)
    setError(undefined)

    try {
      const codeReader = new BrowserQRCodeReader()
      const videoInputDevices = await codeReader.listVideoInputDevices()
      
      if (videoInputDevices.length === 0) {
        throw new Error('No camera found')
      }

      const selectedDeviceId = videoInputDevices[0].deviceId

      const result = await codeReader.decodeOnceFromVideoDevice(
        selectedDeviceId,
        'video-preview'
      )

      // Parse signature QR
      const signatureData: SignatureData = JSON.parse(result.getText())

      // Validate
      if (!signatureData.signature || !signatureData.signer) {
        throw new Error('Invalid signature QR code')
      }

      // Submit signature to Transaction Service
      await sdk.submitSignature(safeTxHash, signatureData.signature)

      // Success
      setScanning(false)
      // Show success notification
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to scan QR code')
    }
  }

  const stopScanning = () => {
    setScanning(false)
    setError(undefined)
  }

  return (
    <>
      <Button
        variant="contained"
        onClick={startScanning}
        startIcon={<span>📱</span>}
      >
        Import Signature from Airgapped Device
      </Button>

      <Dialog
        open={scanning}
        onClose={stopScanning}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Scan Signature QR Code</DialogTitle>
        <DialogContent>
          <Box sx={{ position: 'relative', width: '100%', paddingTop: '75%' }}>
            <video
              id="video-preview"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          </Box>

          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}

          <Alert severity="info" sx={{ mt: 2 }}>
            Point your camera at the signature QR code displayed on your airgapped device
          </Alert>
        </DialogContent>
      </Dialog>
    </>
  )
}
```

**Integration:**
```typescript
// In transaction details page
import { ImportSignatureButton } from './ImportSignature'

export function TransactionDetails({ txId }: { txId: string }) {
  // ...existing code...

  return (
    <Box>
      {/* Show if transaction is pending and needs signatures */}
      {isPending && needsSignature && (
        <>
          <AirgappedSignButton safeTx={safeTx} />
          <ImportSignatureButton safeTxHash={safeTx.safeTxHash} />
        </>
      )}
      
      {/* ...existing code... */}
    </Box>
  )
}
```

---

### Modification 3: API Integration

**File:** `apps/web/src/services/tx/txSender.ts`

**Add signature submission:**
```typescript
export async function submitSignature(
  chainId: string,
  safeTxHash: string,
  signature: string
): Promise<void> {
  const url = `${getTxServiceUrl(chainId)}/api/v1/multisig-transactions/${safeTxHash}/confirmations/`
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ signature })
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to submit signature')
  }
}
```

---

### Modification 4: Workflow Wizard (Optional)

**File:** `apps/web/src/components/tx/AirgappedFlow/index.tsx` (NEW)

**Create wizard:**
```typescript
import { useState } from 'react'
import { Stepper, Step, StepLabel, StepContent, Button, Box } from '@mui/material'
import { AirgappedSignButton } from '../SignTransaction/AirgappedSign'
import { ImportSignatureButton } from '../SignTransaction/ImportSignature'

export function AirgappedWorkflow({ safeTx }: { safeTx: SafeTransaction }) {
  const [activeStep, setActiveStep] = useState(0)

  const steps = [
    {
      label: 'Export Transaction',
      content: (
        <>
          <p>Generate QR code for your airgapped device to scan</p>
          <AirgappedSignButton safeTx={safeTx} />
          <Button onClick={() => setActiveStep(1)}>Next</Button>
        </>
      )
    },
    {
      label: 'Sign on Airgapped Device',
      content: (
        <>
          <ol>
            <li>Scan the QR code with your airgapped device</li>
            <li>Review all transaction details carefully</li>
            <li>Confirm the Safe address matches</li>
            <li>Sign the transaction</li>
            <li>Your device will display a signature QR code</li>
          </ol>
          <Button onClick={() => setActiveStep(2)}>Next: Import Signature</Button>
        </>
      )
    },
    {
      label: 'Import Signature',
      content: (
        <>
          <p>Scan the signature QR code from your airgapped device</p>
          <ImportSignatureButton safeTxHash={safeTx.safeTxHash} />
        </>
      )
    },
    {
      label: 'Complete',
      content: (
        <Alert severity="success">
          Signature submitted successfully!
        </Alert>
      )
    }
  ]

  return (
    <Stepper activeStep={activeStep} orientation="vertical">
      {steps.map((step, index) => (
        <Step key={step.label}>
          <StepLabel>{step.label}</StepLabel>
          <StepContent>{step.content}</StepContent>
        </Step>
      ))}
    </Stepper>
  )
}
```

---

## 🔐 PART 3: AIRGAPPED WALLET SETUP

### Hardware Wallet Options

#### Option 1: Keystone Wallet (Recommended)

**Specifications:**
- **Type:** Dedicated hardware wallet
- **Connectivity:** None (pure airgapped)
- **Interface:** Camera (scan QR) + Screen (display QR)
- **EIP-712 Support:** ✅ Native
- **Safe Support:** ✅ Built-in

**Setup:**
1. Initialize device with seed phrase
2. Set PIN code
3. Update firmware
4. Generate Ethereum account
5. Export public key/address

**Usage with Safe:**
1. UI generates EIP-712 QR
2. Scan with Keystone camera
3. Keystone displays transaction details (human-readable)
4. User confirms
5. Keystone signs and displays signature QR
6. Scan signature with online device
7. UI submits to Transaction Service

**No custom configuration needed** - works out of box!

---

#### Option 2: AirGap Vault (Free Alternative)

**Specifications:**
- **Type:** Smartphone app (turn old phone into airgap device)
- **Connectivity:** None (disable all network permanently)
- **Interface:** Camera + Screen
- **EIP-712 Support:** ✅ Yes
- **Open Source:** ✅ Yes

**Setup:**
1. Factory reset old smartphone
2. **Never** connect to WiFi/Bluetooth/Cellular
3. Download AirGap Vault APK (via QR or trusted USB)
4. Install app
5. Generate seed phrase
6. Derive Ethereum account

**Usage:**
1. UI generates EIP-712 QR
2. AirGap Vault scans
3. Reviews transaction
4. Signs
5. Displays signature QR
6. Import back to UI

---

#### Option 3: Safe CLI (Command Line)

**Specifications:**
- **Type:** Python CLI tool (official)
- **Connectivity:** None (run on offline computer)
- **Interface:** File-based (USB transfer)
- **EIP-712 Support:** ✅ Yes

**Setup:**
```bash
# On online computer
pip download safe-cli -d safe-cli-offline/

# Transfer to USB, then on offline computer
pip install --no-index --find-links=safe-cli-offline/ safe-cli
```

**Usage:**
```bash
# On offline computer
safe-cli --offline

# Load private key
> load_cli_owners /path/to/key.txt

# Load transaction (from USB)
> load_tx /media/usb/transaction.json

# Review
> show_tx

# Sign
> sign_tx

# Export (to USB)
> export_signature /media/usb/signature.json
```

---

## 📡 PART 4: BACKEND API INTEGRATION

### Transaction Service API Endpoints

#### 1. Propose Transaction
```http
POST /api/v1/safes/{address}/multisig-transactions/

Request Body:
{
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
  "origin": "Safe Web App"
}

Response:
{
  "safeTxHash": "0xabc123..."
}
```

#### 2. Submit Signature
```http
POST /api/v1/multisig-transactions/{safeTxHash}/confirmations/

Request Body:
{
  "signature": "0x1a2b3c4d..."
}

Response: 200 OK
```

#### 3. Get Transaction Details
```http
GET /api/v1/multisig-transactions/{safeTxHash}/

Response:
{
  "safeTxHash": "0xabc123...",
  "safe": "0x...",
  "to": "0x...",
  "value": "1000000000000000000",
  "confirmations": [
    {
      "owner": "0x...",
      "signature": "0x...",
      "signatureType": "EOA",
      "submissionDate": "2026-01-02T10:00:00Z"
    }
  ],
  "confirmationsRequired": 2,
  "isExecuted": false,
  "nonce": 0
}
```

---

## 🔧 PART 5: CONFIGURATION FILES

### Docker Compose Configuration

**File:** `safe-infrastructure/docker-compose.yml`

**Key services:**
```yaml
services:
  nginx:
    image: nginx:alpine
    ports:
      - "8000:8000"
    volumes:
      - ./docker/nginx:/etc/nginx/templates
    depends_on:
      - txs-web
      - cfg-web
      - cgw-web

  txs-web:
    image: safeglobal/safe-transaction-service:${TXS_VERSION}
    env_file:
      - .env
    depends_on:
      - db
      - redis

  cfg-web:
    image: safeglobal/safe-config-service:${CFG_VERSION}
    env_file:
      - .env
    depends_on:
      - db

  cgw-web:
    image: safeglobal/safe-client-gateway-nest:${CGW_VERSION}
    env_file:
      - .env
    depends_on:
      - redis

  db:
    image: postgres:14-alpine
    environment:
      POSTGRES_PASSWORD: postgres
    volumes:
      - postgres-data:/var/lib/postgresql/data

  redis:
    image: redis:alpine
    volumes:
      - redis-data:/data

volumes:
  postgres-data:
  redis-data:
```

---

### Environment Variables

**File:** `safe-infrastructure/.env`

```bash
# Database
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_NAME=safe_transaction_db

# Redis
REDIS_URL=redis://redis:6379/0

# Ethereum Node
RPC_NODE_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY

# Transaction Service
DJANGO_SECRET_KEY=your-secret-key-here
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
ETHEREUM_MAINNET_NODE=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY
ETHEREUM_TRACING_NODE=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY

# Client Gateway
SAFE_CONFIG_BASE_URI=http://cfg-web:8000
TRANSACTION_SERVICE_BASE_URI=http://txs-web:8000

# Service Versions
TXS_VERSION=latest
CFG_VERSION=latest
CGW_VERSION=latest
UI_VERSION=latest

# Reverse Proxy
REVERSE_PROXY_PORT=8000
```

---

## 🧪 PART 6: TESTING & VALIDATION

### Testing Checklist

#### Infrastructure Testing
- [ ] All Docker containers running
- [ ] PostgreSQL accessible
- [ ] Redis accessible
- [ ] Transaction Service API responding
- [ ] Client Gateway API responding
- [ ] UI loading

#### API Testing
```bash
# Health checks
curl http://localhost:8000/cfg/api/v1/chains/
curl http://localhost:8000/cgw/health
curl http://localhost:8000/api/v1/about/

# Create Safe (via UI)
# Verify in Transaction Service
curl http://localhost:8000/api/v1/safes/{safe-address}/
```

#### UI QR Testing
- [ ] Generate EIP-712 QR code
- [ ] QR code scannable by airgapped device
- [ ] Airgapped device displays correct transaction details
- [ ] Signature QR generated by airgapped device
- [ ] UI can scan signature QR
- [ ] Signature submitted successfully to Transaction Service

#### End-to-End Testing
- [ ] Create Safe via UI
- [ ] Propose transaction
- [ ] Export transaction as EIP-712 QR
- [ ] Sign on Keystone/AirGap
- [ ] Import signature via QR
- [ ] Collect threshold signatures
- [ ] Execute transaction
- [ ] Verify on blockchain
- [ ] Check transaction history in UI

---

## 🔍 PART 7: TROUBLESHOOTING

### Common Issues

#### Issue: Docker containers not starting
```bash
# Check logs
docker-compose logs txs-web
docker-compose logs db

# Common fix: Reset database
docker-compose down -v
docker-compose up -d
```

#### Issue: Transaction Service not indexing
```bash
# Check worker logs
docker-compose logs txs-worker

# Verify RPC connection
docker-compose exec txs-web python manage.py check_ethereum_node

# Force reindex (if needed)
docker-compose exec txs-web python manage.py reindex_master_copies
```

#### Issue: QR code too large
```javascript
// Solution: Compress data or use multiple QR codes
const qrData = JSON.stringify(eip712Data)
if (qrData.length > 2000) {
  // Split into multiple QR codes
  // Or increase QR version/error correction
}
```

#### Issue: Signature verification failed
```bash
# Check signature format
# EIP-712 signature should be 65 bytes (130 hex chars + 0x prefix)
# Format: 0x + 32 bytes r + 32 bytes s + 1 byte v
```

---

## 📚 PART 8: REFERENCES & RESOURCES

### Official Documentation
- **Safe Smart Account:** https://docs.safe.global/safe-smart-account
- **Safe Core SDK:** https://docs.safe.global/safe-core-aa-sdk
- **Transaction Service API:** https://safe-transaction-mainnet.safe.global/
- **EIP-712 Spec:** https://eips.ethereum.org/EIPS/eip-712

### Repositories
- **safe-smart-account:** https://github.com/safe-global/safe-smart-account
- **safe-wallet-monorepo:** https://github.com/safe-global/safe-wallet-web
- **safe-infrastructure:** https://github.com/safe-global/safe-infrastructure

### Hardware Wallets
- **Keystone:** https://keyst.one/ | https://support.keyst.one/
- **AirGap:** https://airgap.it/ | https://github.com/airgap-it
- **Safe CLI:** https://github.com/safe-global/safe-cli

---

## ✅ SUMMARY

### Services Required
1. ✅ safe-infrastructure (Docker Compose)
2. ✅ safe-transaction-service (Backend)
3. ✅ safe-client-gateway (API Gateway)
4. ✅ safe-wallet-monorepo (UI - **needs modifications**)
5. ✅ safe-deployments (Contract info)
6. ✅ safe-config-service (Chain config)

### UI Modifications Required
1. ✅ Generate EIP-712 QR code component
2. ✅ Scan signature QR code component
3. ✅ API integration for signature submission
4. ✅ Optional: Workflow wizard

### Dependencies to Add
```
qrcode
@ethersproject/hash
@zxing/library
qr-scanner
```

### No Backend Changes Needed
- ✅ Transaction Service: Works as-is
- ✅ Client Gateway: Works as-is
- ✅ All APIs: Ready for airgapped workflow

### Airgapped Devices
- ✅ Use existing: Keystone, AirGap, Ledger, Safe CLI
- ✅ No custom development needed
- ✅ All support EIP-712 standard

---

**Technical implementation is straightforward: Deploy infrastructure + UI QR features = Complete airgapped support!**

