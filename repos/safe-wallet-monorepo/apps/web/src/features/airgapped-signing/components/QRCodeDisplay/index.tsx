/**
 * QR Code Display Component
 *
 * Displays a QR code for a Safe transaction
 * Supports export functionality
 */

'use client'

import React, { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import type { QRPayload } from '../../types/qrData'

interface QRCodeDisplayProps {
  payload: QRPayload
  size?: number
  title?: string
  showExport?: boolean
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  payload,
  size = 400,
  title = 'Scan to Sign Transaction',
  showExport = true,
}) => {
  const payloadString = JSON.stringify(payload)

  /**
   * Download QR code as PNG
   */
  const handleExportPNG = () => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = size
    canvas.height = size

    // Get SVG data
    const svg = document.querySelector('.qr-code-svg') as SVGElement
    if (!svg) return

    const svgData = new XMLSerializer().serializeToString(svg)
    const img = new Image()
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)

    img.onload = () => {
      ctx.drawImage(img, 0, 0)
      URL.revokeObjectURL(url)

      canvas.toBlob((blob) => {
        if (!blob) return
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = `safe-transaction-qr-${Date.now()}.png`
        a.click()
        URL.revokeObjectURL(a.href)
      })
    }

    img.src = url
  }

  /**
   * Download QR code as SVG
   */
  const handleExportSVG = () => {
    const svg = document.querySelector('.qr-code-svg') as SVGElement
    if (!svg) return

    const svgData = new XMLSerializer().serializeToString(svg)
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = `safe-transaction-qr-${Date.now()}.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  /**
   * Copy QR data to clipboard
   */
  const handleCopyData = async () => {
    try {
      await navigator.clipboard.writeText(payloadString)
      alert('Transaction data copied to clipboard!')
    } catch (err) {
      console.error('Failed to copy:', err)
      alert('Failed to copy to clipboard')
    }
  }

  const payloadSize = new Blob([payloadString]).size

  return (
    <div
      style={{
        padding: '20px',
        border: '1px solid #e0e0e0',
        borderRadius: '12px',
        background: '#ffffff',
        textAlign: 'center',
      }}
    >
      <h3 style={{ marginTop: 0, marginBottom: '15px' }}>{title}</h3>

      {/* QR Code */}
      <div
        style={{
          padding: '20px',
          background: '#ffffff',
          display: 'inline-block',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}
      >
        <QRCodeSVG
          value={payloadString}
          size={size}
          level="M"
          className="qr-code-svg"
        />
      </div>

      {/* Payload Info */}
      <div
        style={{
          marginTop: '15px',
          padding: '10px',
          background: '#f5f5f5',
          borderRadius: '8px',
          fontSize: '14px',
          color: '#666',
        }}
      >
        <div>
          <strong>Network:</strong> Chain ID {payload.network}
        </div>
        <div>
          <strong>Safe:</strong> {payload.safe.slice(0, 10)}...{payload.safe.slice(-8)}
        </div>
        <div>
          <strong>Payload Size:</strong> {payloadSize} bytes
        </div>
      </div>

      {/* Export Controls */}
      {showExport && (
        <div style={{ marginTop: '20px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button
            onClick={handleExportPNG}
            style={{
              padding: '8px 16px',
              background: '#12FF80',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Export PNG
          </button>
          <button
            onClick={handleExportSVG}
            style={{
              padding: '8px 16px',
              background: '#12FF80',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Export SVG
          </button>
          <button
            onClick={handleCopyData}
            style={{
              padding: '8px 16px',
              background: '#f0f0f0',
              border: '1px solid #ccc',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            Copy Data
          </button>
        </div>
      )}

      {/* Instructions */}
      <div
        style={{
          marginTop: '20px',
          padding: '15px',
          background: '#e3f2fd',
          borderRadius: '8px',
          textAlign: 'left',
          fontSize: '14px',
        }}
      >
        <strong>Instructions:</strong>
        <ol style={{ marginTop: '10px', marginBottom: 0, paddingLeft: '20px' }}>
          <li>Scan this QR code with your airgapped device (e.g., Keystone wallet)</li>
          <li>Review the transaction details on your device</li>
          <li>Sign the transaction with your private key</li>
          <li>Scan the signature QR code from your device</li>
        </ol>
      </div>
    </div>
  )
}

