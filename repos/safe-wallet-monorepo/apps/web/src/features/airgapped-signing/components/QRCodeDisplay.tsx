/**
 * QR Code Display Component
 *
 * Displays QR code using data URL (not blob) to avoid CSP issues
 */

import React, { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import type { QRTransactionPayload } from '../types/qrData'

interface QRCodeDisplayProps {
  payload: QRTransactionPayload
  size?: number
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({ payload, size = 300 }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('')
  const [error, setError] = useState<string>('')

  useEffect(() => {
    const generateQR = async () => {
      try {
        // Convert payload to JSON string
        const jsonString = JSON.stringify(payload)

        console.log('Generating QR code...')
        console.log('Payload size:', jsonString.length, 'characters')
        console.log('Payload preview:', jsonString.substring(0, 100) + '...')

        // Warn if payload is large
        if (jsonString.length > 1000) {
          console.warn(`⚠️ Large payload (${jsonString.length} chars). QR may be hard to scan.`)
          console.warn('Consider using error correction level L for payloads > 1000 chars')
        }

        // Choose error correction based on size
        const errorLevel = jsonString.length > 1500 ? 'L' : jsonString.length > 1000 ? 'M' : 'H'
        console.log(`Using error correction level: ${errorLevel}`)

        // Generate QR as data URL with optimized settings
        const dataUrl = await QRCode.toDataURL(jsonString, {
          width: Math.max(size, 400), // Minimum 400px for better scanning
          margin: 4, // More margin for better pattern detection
          color: {
            dark: '#000000',
            light: '#FFFFFF',
          },
          errorCorrectionLevel: errorLevel, // Dynamic based on payload size
          type: 'image/png', // PNG for lossless quality
          rendererOpts: {
            quality: 1, // Highest quality
          },
        })

        console.log('QR code generated successfully')
        setQrDataUrl(dataUrl)
      } catch (err) {
        console.error('QR generation error:', err)
        setError((err as Error).message)
      }
    }

    generateQR()
  }, [payload, size])

  if (error) {
    return (
      <div style={{ padding: '20px', background: '#fee', borderRadius: '8px', color: '#c00' }}>
        <strong>QR Generation Error:</strong> {error}
      </div>
    )
  }

  if (!qrDataUrl) {
    return <div style={{ padding: '20px' }}>Generating QR code...</div>
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <h2>Transaction QR Code</h2>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        Scan this QR code with your airgapped device to sign the transaction
      </p>

      {/* QR Code Image - using data URL */}
      <div
        style={{
          display: 'inline-block',
          padding: '20px',
          background: '#fff',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}
      >
        <img
          src={qrDataUrl}
          alt="Transaction QR Code"
          style={{
            display: 'block',
            width: size,
            height: size,
          }}
        />
      </div>

      {/* Transaction Details */}
      <div
        style={{
          marginTop: '30px',
          padding: '15px',
          background: '#f5f5f5',
          borderRadius: '8px',
          textAlign: 'left',
          maxWidth: '600px',
          margin: '30px auto 0',
        }}
      >
        <h3 style={{ marginTop: 0 }}>Transaction Details:</h3>
        <div style={{ fontFamily: 'monospace', fontSize: '12px' }}>
          <div style={{ marginBottom: '8px' }}>
            <strong>To:</strong> {payload.transaction.to}
          </div>
          <div style={{ marginBottom: '8px' }}>
            <strong>Value:</strong> {payload.transaction.value}
          </div>
          <div style={{ marginBottom: '8px' }}>
            <strong>Nonce:</strong> {payload.transaction.nonce}
          </div>
          <div style={{ marginBottom: '8px' }}>
            <strong>Chain ID:</strong> {payload.chainId}
          </div>
          <div style={{ marginBottom: '8px' }}>
            <strong>Safe Address:</strong> {payload.safeAddress}
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div style={{ marginTop: '20px', padding: '15px', background: '#e3f2fd', borderRadius: '8px' }}>
        <h4 style={{ marginTop: 0 }}>Next Steps:</h4>
        <ol style={{ textAlign: 'left', paddingLeft: '20px' }}>
          <li>Scan this QR code with your airgapped signing device</li>
          <li>Review the transaction details on your device</li>
          <li>Sign the transaction using your hardware wallet</li>
          <li>Generate a signature QR code</li>
          <li>Scan the signature QR with this app to submit</li>
        </ol>
      </div>

      {/* Download Button */}
      <button
        onClick={() => {
          const link = document.createElement('a')
          link.download = 'safe-transaction-qr.png'
          link.href = qrDataUrl
          link.click()
        }}
        style={{
          marginTop: '20px',
          padding: '12px 24px',
          background: '#12FF80',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontWeight: 'bold',
        }}
      >
        Download QR Code
      </button>
    </div>
  )
}

