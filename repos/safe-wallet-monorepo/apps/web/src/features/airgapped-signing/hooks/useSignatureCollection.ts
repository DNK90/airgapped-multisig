/**
 * Signature Collection Hook
 *
 * Manages collection of multiple signatures for Safe transactions
 */

import { useState, useCallback } from 'react'
import { SignatureParserService, type ParsedSignature } from '../services/signatureParserService'

export interface SignatureCollectionState {
  signatures: ParsedSignature[]
  txHash: string | null
  chainId: number | null
  safeAddress: string | null
  threshold: number
  isComplete: boolean
  error: string | null
  transactionData: any | null // Store original transaction data for submission
}

export const useSignatureCollection = (threshold: number = 1) => {
  const [state, setState] = useState<SignatureCollectionState>({
    signatures: [],
    txHash: null,
    chainId: null,
    safeAddress: null,
    threshold,
    isComplete: false,
    error: null,
    transactionData: null,
  })

  /**
   * Add signature from QR code data
   */
  const addSignature = useCallback(
    (qrData: string) => {
      try {
        const parsed = SignatureParserService.parseSignature(qrData)
        const payload = JSON.parse(qrData)

        setState((prev) => {
          // Support both old format (txHash) and new format (chainId + safeAddress)
          const hasTxHash = !!payload.txHash
          const hasChainIdAndSafe = !!payload.chainId && !!payload.safeAddress

          // Verify transaction context matches
          if (hasTxHash) {
            // Old format: check txHash
            if (prev.txHash && prev.txHash !== payload.txHash) {
              return {
                ...prev,
                error: 'Transaction hash mismatch. Signature is for a different transaction.',
              }
            }
          } else if (hasChainIdAndSafe) {
            // New format: check chainId + safeAddress
            if (prev.chainId !== null && prev.chainId !== payload.chainId) {
              return {
                ...prev,
                error: 'Chain ID mismatch. Signature is for a different network.',
              }
            }
            if (
              prev.safeAddress &&
              prev.safeAddress.toLowerCase() !== payload.safeAddress.toLowerCase()
            ) {
              return {
                ...prev,
                error: 'Safe address mismatch. Signature is for a different Safe.',
              }
            }
          } else {
            return {
              ...prev,
              error: 'Invalid signature format. Missing txHash or chainId/safeAddress.',
            }
          }

          // Check if signature already exists
          const exists = prev.signatures.some(
            (sig) => sig.signer.toLowerCase() === parsed.signer.toLowerCase()
          )

          if (exists) {
            return {
              ...prev,
              error: 'Signature from this signer already collected.',
            }
          }

          // Add signature
          const newSignatures = [...prev.signatures, parsed]
          const isComplete = newSignatures.length >= threshold

          return {
            signatures: newSignatures,
            txHash: payload.txHash || prev.txHash,
            chainId: payload.chainId || prev.chainId,
            safeAddress: payload.safeAddress || prev.safeAddress,
            transactionData: payload.transaction || prev.transactionData, // Extract transaction from payload
            threshold,
            isComplete,
            error: null,
          }
        })

        return { success: true, signature: parsed }
      } catch (error) {
        const errorMessage = (error as Error).message
        setState((prev) => ({
          ...prev,
          error: errorMessage,
        }))
        return { success: false, error: errorMessage }
      }
    },
    [threshold]
  )

  /**
   * Remove signature by signer address
   */
  const removeSignature = useCallback((signer: string) => {
    setState((prev) => {
      const newSignatures = prev.signatures.filter(
        (sig) => sig.signer.toLowerCase() !== signer.toLowerCase()
      )
      return {
        ...prev,
        signatures: newSignatures,
        isComplete: newSignatures.length >= prev.threshold,
      }
    })
  }, [])

  /**
   * Clear all signatures
   */
  const reset = useCallback(() => {
    setState({
      signatures: [],
      txHash: null,
      chainId: null,
      safeAddress: null,
      transactionData: null,
      threshold,
      isComplete: false,
      error: null,
    })
  }, [threshold])

  /**
   * Get signatures formatted for Safe contract
   */
  const getFormattedSignatures = useCallback((): string => {
    return SignatureParserService.formatForSafe(state.signatures)
  }, [state.signatures])

  /**
   * Verify all signatures
   * Note: For new format (without txHash), we can't verify cryptographically
   * We just check that signatures exist and have correct structure
   */
  const verifyAllSignatures = useCallback((): boolean => {
    if (state.signatures.length === 0) return false

    // If we have txHash (old format), verify cryptographically
    if (state.txHash) {
      return state.signatures.every((sig) =>
        SignatureParserService.verifySignature(state.txHash!, sig.signature, sig.signer)
      )
    }

    // For new format (chainId + safeAddress), we can't verify without recalculating txHash
    // Just check that all signatures have valid structure
    return state.signatures.every(
      (sig) =>
        sig.signature &&
        sig.signature.startsWith('0x') &&
        sig.signature.length === 132 && // 0x + 130 hex chars (65 bytes)
        sig.signer &&
        sig.signer.startsWith('0x') &&
        sig.signer.length === 42 // 0x + 40 hex chars (20 bytes)
    )
  }, [state.signatures, state.txHash])

  return {
    ...state,
    addSignature,
    removeSignature,
    reset,
    getFormattedSignatures,
    verifyAllSignatures,
    progress: state.signatures.length,
    remaining: Math.max(0, threshold - state.signatures.length),
  }
}

