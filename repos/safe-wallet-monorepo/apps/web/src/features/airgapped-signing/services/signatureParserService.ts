/**
 * Signature Parser Service
 *
 * Parse and validate signatures from QR code data
 */

import { ethers } from 'ethers'
import type { QRSignaturePayload } from '../types/qrData'

export interface ParsedSignature {
  signer: string
  signature: string
  v: number
  r: string
  s: string
}

export class SignatureParserService {
  /**
   * Parse signature from QR code data
   */
  static parseSignature(qrData: string): ParsedSignature {
    try {
      // Try to parse as JSON
      const payload: any = JSON.parse(qrData)

      // Validate payload structure
      if (!this.isValidSignaturePayload(payload)) {
        throw new Error('Invalid signature payload structure')
      }

      // Parse signature components
      const sig = ethers.Signature.from(payload.signature)

      // Handle signer recovery
      let signer = payload.signer

      // If signer not provided, try to recover
      if (!signer) {
        // Try with txHash (old format) or calculate from chainId/safeAddress (new format)
        if (payload.txHash) {
          signer = this.recoverSigner(payload.txHash, payload.signature)
        } else {
          // New format doesn't include txHash in QR, signer should be included
          throw new Error('Signer address required in signature payload')
        }
      }

      return {
        signer,
        signature: payload.signature,
        v: sig.v,
        r: sig.r,
        s: sig.s,
      }
    } catch (error) {
      console.error('Signature parsing failed:', error)
      throw new Error(`Failed to parse signature: ${(error as Error).message}`)
    }
  }

  /**
   * Validate signature payload structure
   * Supports both old and new formats
   */
  static isValidSignaturePayload(payload: any): boolean {
    if (!payload || typeof payload !== 'object') {
      return false
    }

    // Must have signature
    if (typeof payload.signature !== 'string' || !payload.signature.startsWith('0x')) {
      return false
    }

    // Must have signer address
    if (typeof payload.signer !== 'string' || !payload.signer.startsWith('0x')) {
      return false
    }

    // Old format: version + txHash
    const isOldFormat =
      typeof payload.version === 'string' &&
      typeof payload.txHash === 'string' &&
      payload.txHash.startsWith('0x')

    // New format: chainId + safeAddress
    const isNewFormat =
      typeof payload.chainId === 'number' && typeof payload.safeAddress === 'string'

    return isOldFormat || isNewFormat
  }

  /**
   * Recover signer address from signature
   */
  static recoverSigner(txHash: string, signature: string): string {
    try {
      const recoveredAddress = ethers.recoverAddress(txHash, signature)
      return recoveredAddress
    } catch (error) {
      console.error('Signer recovery failed:', error)
      throw new Error('Could not recover signer address from signature')
    }
  }

  /**
   * Verify signature is valid for given hash
   */
  static verifySignature(txHash: string, signature: string, expectedSigner: string): boolean {
    try {
      const recoveredSigner = this.recoverSigner(txHash, signature)
      return recoveredSigner.toLowerCase() === expectedSigner.toLowerCase()
    } catch (error) {
      console.error('Signature verification failed:', error)
      return false
    }
  }

  /**
   * Parse multiple signatures (for multi-sig)
   */
  static parseMultipleSignatures(qrData: string): ParsedSignature[] {
    try {
      const payload = JSON.parse(qrData)

      // Check if it's a multi-signature payload
      if (Array.isArray(payload.signatures)) {
        return payload.signatures.map((sig: any) => ({
          signer: sig.signer || this.recoverSigner(payload.txHash, sig.signature),
          signature: sig.signature,
          v: ethers.Signature.from(sig.signature).v,
          r: ethers.Signature.from(sig.signature).r,
          s: ethers.Signature.from(sig.signature).s,
        }))
      }

      // Single signature
      return [this.parseSignature(qrData)]
    } catch (error) {
      console.error('Multi-signature parsing failed:', error)
      throw new Error('Failed to parse signatures')
    }
  }

  /**
   * Validate signature format
   */
  static isValidSignatureFormat(signature: string): boolean {
    try {
      // Check if it's a valid hex string
      if (!signature.startsWith('0x')) return false

      // Should be 132 characters (0x + 65 bytes * 2)
      if (signature.length !== 132) return false

      // Try to parse it
      ethers.Signature.from(signature)
      return true
    } catch {
      return false
    }
  }

  /**
   * Get signature components
   */
  static getSignatureComponents(signature: string): { v: number; r: string; s: string } {
    const sig = ethers.Signature.from(signature)
    return {
      v: sig.v,
      r: sig.r,
      s: sig.s,
    }
  }

  /**
   * Format signature for Safe contract
   * Safe expects signatures in specific format
   */
  static formatForSafe(signatures: ParsedSignature[]): string {
    // Sort signatures by signer address (ascending)
    const sorted = [...signatures].sort((a, b) => {
      return a.signer.toLowerCase().localeCompare(b.signer.toLowerCase())
    })

    // Concatenate signatures
    return sorted.map((sig) => sig.signature.slice(2)).join('')
  }
}

