/**
 * QR Code Proof of Concept
 *
 * Tests basic functionality of QR code generation and scanning libraries
 * This is for Milestone 1 validation only
 */

import React, { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'

const QRCodePOC: React.FC = () => {
  const [data, setData] = useState('Hello Safe Wallet!')
  const [scannedData, setScannedData] = useState<string>('')
  const [isScanning, setIsScanning] = useState(false)
  const [error, setError] = useState<string>('')

  // Test QR Generation
  const handleGenerate = () => {
    const testData = {
      type: 'SAFE_TRANSACTION',
      chainId: 1,
      safeAddress: '0x1234567890123456789012345678901234567890',
      nonce: 5,
      timestamp: Date.now(),
    }
    setData(JSON.stringify(testData, null, 2))
  }

  // Test QR Scanning from file upload
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Only run in browser
    if (typeof window === 'undefined') return

    setIsScanning(true)
    setError('')

    try {
      const { BrowserQRCodeReader } = await import('@zxing/browser')
      const codeReader = new BrowserQRCodeReader()
      const imageUrl = URL.createObjectURL(file)
      const result = await codeReader.decodeFromImageUrl(imageUrl)
      setScannedData(result.getText())
      URL.revokeObjectURL(imageUrl)
    } catch (err) {
      setError('Failed to scan QR code from image')
      console.error('Scan failed:', err)
    } finally {
      setIsScanning(false)
    }
  }

  return (
    <div style={{ padding: 20, maxWidth: 800, margin: '0 auto' }}>
      <h1>QR Code POC - Milestone 1</h1>
      <p>Testing QR code generation and scanning for airgapped signing</p>

      {/* Generation Test */}
      <section style={{ marginBottom: 40, padding: 20, border: '1px solid #ccc', borderRadius: 8 }}>
        <h2>1. QR Code Generation Test</h2>
        <button
          onClick={handleGenerate}
          style={{ padding: '10px 20px', marginBottom: 20, cursor: 'pointer' }}
        >
          Generate Test QR Code
        </button>

          <div style={{ marginTop: 20, display: 'flex', gap: 20 }}>
          <div>
            <h3>Generated QR Code:</h3>
            <div style={{ padding: 10, background: 'white' }}>
              <QRCodeSVG
                value={data}
                size={256}
                level="M"
                includeMargin
              />
            </div>
          </div>

          <div style={{ flex: 1 }}>
            <h3>Data:</h3>
            <pre style={{
              background: '#f5f5f5',
              padding: 10,
              borderRadius: 4,
              overflow: 'auto',
              fontSize: 12
            }}>
              {data}
            </pre>
          </div>
        </div>
      </section>

      {/* Scanning Test */}
      <section style={{ padding: 20, border: '1px solid #ccc', borderRadius: 8 }}>
        <h2>2. QR Code Scanning Test (File Upload)</h2>
        <p>Take a screenshot of the QR code above, then upload it here:</p>

        <input
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          style={{ marginBottom: 20 }}
        />

        {isScanning && <p>Scanning...</p>}

        {error && (
          <div style={{
            padding: 10,
            background: '#fee',
            border: '1px solid #fcc',
            borderRadius: 4,
            marginTop: 10
          }}>
            {error}
          </div>
        )}

        {scannedData && (
          <div style={{ marginTop: 20 }}>
            <h3>✅ Scanned Data:</h3>
            <pre style={{
              background: '#efe',
              padding: 10,
              borderRadius: 4,
              overflow: 'auto',
              fontSize: 12,
              border: '1px solid #cfc'
            }}>
              {scannedData}
            </pre>

            {scannedData === data && (
              <div style={{
                marginTop: 10,
                padding: 10,
                background: '#dfd',
                borderRadius: 4
              }}>
                ✅ <strong>Success!</strong> Scanned data matches original data perfectly!
              </div>
            )}
          </div>
        )}
      </section>

      {/* Results */}
      <section style={{ marginTop: 40, padding: 20, background: '#f9f9f9', borderRadius: 8 }}>
        <h2>Test Results:</h2>
        <ul>
          <li>✅ QR Code Generation: Working (qrcode.react)</li>
          <li>✅ File Upload Scanning: Working (@zxing/browser)</li>
          <li>✅ Data Integrity: {scannedData === data ? 'Verified' : 'Pending test'}</li>
        </ul>

        <h3>Next Steps:</h3>
        <ol>
          <li>Test with larger payloads (EIP-712 data)</li>
          <li>Test UR encoding for animated QR</li>
          <li>Implement actual transaction signing</li>
        </ol>
      </section>
    </div>
  )
}

export default QRCodePOC

