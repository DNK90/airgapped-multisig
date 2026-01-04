/**
 * useQRCodeGeneration Hook
 *
 * Manages QR code generation for Safe transactions
 */

import { useState, useCallback } from 'react'
import { QRCodeService } from '../services/qrCodeService'
import { EIP712Service } from '../services/eip712Service'
import type { QRPayload } from '../types/qrData'
import type { SafeTxData } from '../types/eip712'

export interface UseQRCodeGenerationResult {
  qrDataUrl: string | null
  qrPayload: QRPayload | null
  isGenerating: boolean
  error: string | null
  generateQR: (safeTx: SafeTxData, chainId: number, safeAddress: string) => Promise<void>
  reset: () => void
}

export const useQRCodeGeneration = (): UseQRCodeGenerationResult => {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [qrPayload, setQrPayload] = useState<QRPayload | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /**
   * Generate QR code for Safe transaction
   */
  const generateQR = useCallback(
    async (safeTx: SafeTxData, chainId: number, safeAddress: string) => {
      setIsGenerating(true)
      setError(null)

      try {
        // Create EIP-712 data
        const eip712Data = EIP712Service.createEIP712Data(chainId, safeAddress, safeTx)

        // Create QR payload
        const payload: QRPayload = {
          version: '1.0.0',
          network: chainId,
          safe: safeAddress,
          transaction: eip712Data,
          metadata: {
            createdAt: Date.now(),
            createdBy: 'Safe Wallet Web',
          },
        }

        // Check if we need animated QR
        if (QRCodeService.needsAnimatedQR(payload)) {
          throw new Error('Transaction too large for standard QR. Animated QR not yet implemented.')
        }

        // Generate QR code
        const dataUrl = await QRCodeService.generateTransactionQR(payload, {
          size: 512,
          errorCorrectionLevel: 'M',
        })

        setQrDataUrl(dataUrl)
        setQrPayload(payload)
      } catch (err) {
        setError((err as Error).message)
        console.error('QR generation failed:', err)
      } finally {
        setIsGenerating(false)
      }
    },
    []
  )

  /**
   * Reset state
   */
  const reset = useCallback(() => {
    setQrDataUrl(null)
    setQrPayload(null)
    setError(null)
  }, [])

  return {
    qrDataUrl,
    qrPayload,
    isGenerating,
    error,
    generateQR,
    reset,
  }
}

