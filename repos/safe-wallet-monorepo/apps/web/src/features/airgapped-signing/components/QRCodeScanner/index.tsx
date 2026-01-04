/**
 * QR Code Scanner Component
 *
 * Simplified for POC - File upload based scanning
 * No camera access required
 */

'use client'

import React, { useState, useRef } from 'react'
import { QRScannerService } from '../../services/qrScannerService'

export interface QRCodeScannerProps {
  onScan: (data: string) => void
  onError?: (error: Error) => void
  onClose?: () => void
  title?: string
  description?: string
  allowMultiple?: boolean // NEW: Allow multiple file uploads
  onMultipleScan?: (results: Array<{ data: string; file: File; success: boolean; error?: string }>) => void
}

export const QRCodeScanner: React.FC<QRCodeScannerProps> = ({
  onScan,
  onError,
  onClose,
  title = 'Upload QR Code',
  description = 'Upload an image file containing the QR code',
  allowMultiple = false,
  onMultipleScan,
}) => {
  const [isScanning, setIsScanning] = useState(false)
  const [error, setError] = useState<string>('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [scanProgress, setScanProgress] = useState({ current: 0, total: 0 })
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    if (allowMultiple && files.length > 1) {
      // Handle multiple files
      await handleMultipleFiles(Array.from(files))
    } else {
      // Handle single file (original behavior)
      const file = files[0]

      // Validate file
      const validation = QRScannerService.validateFile(file)
      if (!validation.valid) {
        setError(validation.error || 'Invalid file')
        return
      }

      setError('')
      setSelectedFile(file)

      // Create preview using data URL (CSP safe)
      const reader = new FileReader()
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string
        setPreviewUrl(dataUrl)
      }
      reader.readAsDataURL(file)

      // Auto-scan when file selected
      await handleScan(file)
    }
  }

  const handleMultipleFiles = async (files: File[]) => {
    setIsScanning(true)
    setSelectedFiles(files)
    setScanProgress({ current: 0, total: files.length })

    const results: Array<{ data: string; file: File; success: boolean; error?: string }> = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      setScanProgress({ current: i + 1, total: files.length })

      try {
        // Validate file
        const validation = QRScannerService.validateFile(file)
        if (!validation.valid) {
          results.push({
            data: '',
            file,
            success: false,
            error: validation.error || 'Invalid file',
          })
          continue
        }

        // Scan file
        const data = await QRScannerService.scanFromFile(file)
        results.push({
          data,
          file,
          success: true,
        })

        // Also call individual onScan for each success
        onScan(data)
      } catch (err) {
        results.push({
          data: '',
          file,
          success: false,
          error: (err as Error).message,
        })
      }
    }

    setIsScanning(false)
    setScanProgress({ current: 0, total: 0 })

    // Call batch callback
    if (onMultipleScan) {
      onMultipleScan(results)
    }

    // Show summary
    const successCount = results.filter((r) => r.success).length
    const failCount = results.length - successCount

    if (failCount > 0) {
      setError(`Scanned ${successCount}/${results.length} QR codes successfully. ${failCount} failed.`)
    } else {
      handleCleanup()
    }
  }

  const handleScan = async (file: File) => {
    setIsScanning(true)
    setError('')

    try {
      const data = await QRScannerService.scanFromFile(file)
      onScan(data)
      handleCleanup()
    } catch (err) {
      const errorMessage = (err as Error).message
      setError(errorMessage)
      onError?.(err as Error)
    } finally {
      setIsScanning(false)
    }
  }

  const handleCleanup = () => {
    // Cleanup (data URLs don't need revocation)
    setSelectedFile(null)
    setPreviewUrl('')
    setError('')
    setIsScanning(false)
  }

  const handleClose = () => {
    handleCleanup()
    onClose?.()
  }

  const handleChooseFile = () => {
    fileInputRef.current?.click()
  }

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h2>{title}</h2>
      <p style={{ color: '#666' }}>{description}</p>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
        onChange={handleFileSelect}
        multiple={allowMultiple}
        style={{ display: 'none' }}
      />

      {/* Upload Area */}
      {!selectedFile && selectedFiles.length === 0 && (
        <div
          style={{
            border: '2px dashed #ccc',
            borderRadius: '8px',
            padding: '40px',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onClick={handleChooseFile}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#12FF80'
            e.currentTarget.style.backgroundColor = '#f9f9f9'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = '#ccc'
            e.currentTarget.style.backgroundColor = 'transparent'
          }}
        >
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📁</div>
          <h3>Upload QR Code Image{allowMultiple ? 's' : ''}</h3>
          <p style={{ color: '#666', marginBottom: '16px' }}>{description}</p>
          {allowMultiple && (
            <p style={{ color: '#12FF80', fontSize: '14px', marginBottom: '16px' }}>
              ✨ You can upload multiple QR codes at once
            </p>
          )}
          <button
            style={{
              padding: '10px 24px',
              background: '#12FF80',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '16px',
            }}
          >
            Choose File{allowMultiple ? 's' : ''}
          </button>
        </div>
      )}

      {/* Scanning Progress */}
      {isScanning && scanProgress.total > 1 && (
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '32px', marginBottom: '16px' }}>⏳</div>
          <h3>Scanning QR Codes...</h3>
          <p style={{ color: '#666' }}>
            {scanProgress.current} of {scanProgress.total} scanned
          </p>
          <div
            style={{
              width: '100%',
              height: '8px',
              background: '#e0e0e0',
              borderRadius: '4px',
              marginTop: '16px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${(scanProgress.current / scanProgress.total) * 100}%`,
                height: '100%',
                background: '#12FF80',
                transition: 'width 0.3s',
              }}
            />
          </div>
        </div>
      )}

      {/* Preview & Scanning */}
      {selectedFile && (
        <div>
          {/* Image Preview */}
          <div
            style={{
              border: '1px solid #e0e0e0',
              borderRadius: '8px',
              padding: '16px',
              marginBottom: '16px',
              textAlign: 'center',
              background: '#fff',
            }}
          >
            {previewUrl && (
              <img
                src={previewUrl}
                alt="QR Code Preview"
                style={{
                  maxWidth: '100%',
                  maxHeight: '300px',
                  objectFit: 'contain',
                }}
              />
            )}
          </div>

          {/* File Info */}
          <div style={{ marginBottom: '16px', fontSize: '14px' }}>
            <div>
              <strong>File:</strong> {selectedFile.name}
            </div>
            <div>
              <strong>Size:</strong> {QRScannerService.formatFileSize(selectedFile.size)}
            </div>
          </div>

          {/* Scanning Progress */}
          {isScanning && (
            <div
              style={{
                marginBottom: '16px',
                padding: '12px',
                background: '#f0f8ff',
                borderRadius: '4px',
              }}
            >
              <div style={{ marginBottom: '8px' }}>Scanning QR code...</div>
              <div
                style={{
                  height: '4px',
                  background: '#e0e0e0',
                  borderRadius: '2px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    background: '#12FF80',
                    animation: 'progress 1s ease-in-out infinite',
                  }}
                />
              </div>
            </div>
          )}

          {/* Change File Button */}
          {!isScanning && (
            <button
              onClick={handleChooseFile}
              style={{
                padding: '10px 20px',
                background: '#f0f0f0',
                border: '1px solid #ccc',
                borderRadius: '8px',
                cursor: 'pointer',
                width: '100%',
                marginBottom: '16px',
              }}
            >
              Choose Different File
            </button>
          )}
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div
          style={{
            marginTop: '16px',
            padding: '12px',
            background: '#fee',
            border: '1px solid #fcc',
            borderRadius: '8px',
            color: '#c00',
          }}
        >
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Help Text */}
      <div
        style={{
          marginTop: '20px',
          padding: '16px',
          background: '#f0f8ff',
          border: '1px solid #b3d9ff',
          borderRadius: '8px',
        }}
      >
        <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>How to get QR code image:</div>
        <ol style={{ margin: 0, paddingLeft: '20px' }}>
          <li>Take a screenshot of the QR code on your airgapped device</li>
          <li>Or save the QR code image from Safe Wallet</li>
          <li>Upload it here to scan</li>
        </ol>
      </div>

      {/* Close Button */}
      {onClose && (
        <button
          onClick={handleClose}
          style={{
            marginTop: '20px',
            padding: '10px 20px',
            background: '#f0f0f0',
            border: '1px solid #ccc',
            borderRadius: '8px',
            cursor: 'pointer',
            width: '100%',
          }}
        >
          Cancel
        </button>
      )}

      <style>{`
        @keyframes progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(400%); }
        }
      `}</style>
    </div>
  )
}

