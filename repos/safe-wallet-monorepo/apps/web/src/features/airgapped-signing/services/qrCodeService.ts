/**
 * QR Code Service
 *
 * Handles QR code generation for Safe transactions
 * Supports both standard QR codes and UR-encoded animated QR codes
 */

import QRCode from 'qrcode'
import type { QRPayload } from '../types/qrData'

export interface QRGenerationOptions {
  size?: number // default: 512
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H' // default: 'M'
  margin?: number // default: 4
}

export class QRCodeService {
  private static readonly DEFAULT_SIZE = 512
  private static readonly DEFAULT_ERROR_LEVEL: QRCode.QRCodeErrorCorrectionLevel = 'M'
  private static readonly MAX_QR_SIZE = 2900 // bytes (safe limit for QR codes)
  private static readonly DEFAULT_MARGIN = 4

  /**
   * Generate QR code data URL from Safe transaction payload
   */
  static async generateTransactionQR(
    payload: QRPayload,
    options: QRGenerationOptions = {}
  ): Promise<string> {
    const {
      size = this.DEFAULT_SIZE,
      errorCorrectionLevel = this.DEFAULT_ERROR_LEVEL,
      margin = this.DEFAULT_MARGIN,
    } = options

    // Serialize payload
    const jsonPayload = JSON.stringify(payload)
    const payloadSize = new Blob([jsonPayload]).size

    // Check if payload fits in standard QR
    if (payloadSize > this.MAX_QR_SIZE) {
      throw new Error(
        `Payload too large for standard QR code: ${payloadSize} bytes. Use animated QR instead.`
      )
    }

    // Generate QR code as data URL
    try {
      const dataUrl = await QRCode.toDataURL(jsonPayload, {
        errorCorrectionLevel,
        width: size,
        margin,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      })

      return dataUrl
    } catch (error) {
      throw new Error(`Failed to generate QR code: ${(error as Error).message}`)
    }
  }

  /**
   * Check if payload needs animated QR (UR encoding)
   */
  static needsAnimatedQR(payload: QRPayload): boolean {
    const jsonPayload = JSON.stringify(payload)
    const payloadSize = new Blob([jsonPayload]).size
    return payloadSize > this.MAX_QR_SIZE
  }

  /**
   * Estimate QR code version needed for payload
   */
  static estimateQRVersion(payloadSize: number): number {
    // QR code version estimation (approximate)
    // Version 1: ~25 bytes, Version 40: ~2953 bytes
    if (payloadSize < 100) return 5
    if (payloadSize < 500) return 10
    if (payloadSize < 1000) return 15
    if (payloadSize < 2000) return 25
    return 40
  }

  /**
   * Generate QR code as SVG string
   */
  static async generateSVG(
    payload: QRPayload,
    options: QRGenerationOptions = {}
  ): Promise<string> {
    const {
      size = this.DEFAULT_SIZE,
      errorCorrectionLevel = this.DEFAULT_ERROR_LEVEL,
      margin = this.DEFAULT_MARGIN,
    } = options

    const jsonPayload = JSON.stringify(payload)

    try {
      const svg = await QRCode.toString(jsonPayload, {
        type: 'svg',
        errorCorrectionLevel,
        width: size,
        margin,
      })

      return svg
    } catch (error) {
      throw new Error(`Failed to generate SVG QR code: ${(error as Error).message}`)
    }
  }
}

