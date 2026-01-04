/**
 * Batch Signature Collector Hook
 *
 * Collects 3 signatures and submits as batch to RPC
 */

import { useState, useCallback } from 'react'
import { ethers } from 'ethers'
import type { QRSignaturePayload } from '../types/qrData'
import type { SafeTxData } from '../types/eip712'

interface BatchSignatureState {
  signatures: QRSignaturePayload[]
  isComplete: boolean
  isSubmitting: boolean
  txHash: string | null
  error: string | null
}

interface UseBatchSignatureCollectionResult {
  state: BatchSignatureState
  addSignature: (signature: QRSignaturePayload) => void
  submitBatch: (safeTxData: SafeTxData, safeAddress: string, chainId: number) => Promise<void>
  reset: () => void
}

export function useBatchSignatureCollection(requiredSignatures: number = 3): UseBatchSignatureCollectionResult {
  const [state, setState] = useState<BatchSignatureState>({
    signatures: [],
    isComplete: false,
    isSubmitting: false,
    txHash: null,
    error: null,
  })

  /**
   * Add a signature to the collection
   */
  const addSignature = useCallback(
    (signature: QRSignaturePayload) => {
      setState((prev) => {
        // Check if already have this signature
        const exists = prev.signatures.some((sig) => sig.signer === signature.signer)
        if (exists) {
          return {
            ...prev,
            error: `Signature from ${signature.signer} already collected`,
          }
        }

        const newSignatures = [...prev.signatures, signature]
        const isComplete = newSignatures.length >= requiredSignatures

        return {
          signatures: newSignatures,
          isComplete,
          isSubmitting: false,
          txHash: null,
          error: null,
        }
      })
    },
    [requiredSignatures]
  )

  /**
   * Submit batch of signatures to Safe contract
   */
  const submitBatch = useCallback(
    async (safeTxData: SafeTxData, safeAddress: string, _chainId: number) => {
      if (state.signatures.length < requiredSignatures) {
        setState((prev) => ({
          ...prev,
          error: `Need ${requiredSignatures} signatures, only have ${state.signatures.length}`,
        }))
        return
      }

      setState((prev) => ({ ...prev, isSubmitting: true, error: null }))

      try {
        // Sort signatures by signer address (required by Safe)
        const sortedSignatures = [...state.signatures].sort((a, b) =>
          a.signer.toLowerCase() < b.signer.toLowerCase() ? -1 : 1
        )

        // Concatenate signatures
        const signaturesBytes = sortedSignatures.map((sig) => sig.signature).join('')

        // Get correct provider (avoid Phantom)
        if (!window.ethereum) {
          throw new Error('No wallet provider found')
        }

        let provider = window.ethereum

        // Handle multiple wallets
        if ((window.ethereum as any).providers) {
          const metamask = (window.ethereum as any).providers.find(
            (p: any) => p.isMetaMask && !p.isPhantom
          )
          if (metamask) {
            provider = metamask
          } else {
            const nonPhantom = (window.ethereum as any).providers.find((p: any) => !p.isPhantom)
            if (nonPhantom) provider = nonPhantom
          }
        }

        // Check if Phantom
        if ((provider as any).isPhantom) {
          throw new Error('Please use MetaMask or another EVM wallet (not Phantom)')
        }

        const browserProvider = new ethers.BrowserProvider(provider as any)
        const signer = await browserProvider.getSigner()

        // Safe contract ABI
        const SAFE_ABI = [
          'function execTransaction(address to, uint256 value, bytes calldata data, uint8 operation, uint256 safeTxGas, uint256 baseGas, uint256 gasPrice, address gasToken, address payable refundReceiver, bytes memory signatures) public payable returns (bool success)',
        ]

        const safe = new ethers.Contract(safeAddress, SAFE_ABI, signer)

        // Execute transaction
        console.log('Executing Safe transaction with batch signatures...')
        console.log('  Safe:', safeAddress)
        console.log('  To:', safeTxData.to)
        console.log('  Value:', safeTxData.value)
        console.log('  Data:', safeTxData.data)
        console.log('  Signatures:', sortedSignatures.length)

        const tx = await safe.execTransaction(
          safeTxData.to,
          safeTxData.value,
          safeTxData.data,
          safeTxData.operation,
          safeTxData.safeTxGas,
          safeTxData.baseGas,
          safeTxData.gasPrice,
          safeTxData.gasToken,
          safeTxData.refundReceiver,
          signaturesBytes
        )

        console.log('Transaction sent:', tx.hash)

        // Wait for confirmation
        const receipt = await tx.wait()
        console.log('Transaction confirmed:', receipt)

        setState((prev) => ({
          ...prev,
          isSubmitting: false,
          txHash: tx.hash,
          error: null,
        }))
      } catch (error) {
        console.error('Batch submission error:', error)
        setState((prev) => ({
          ...prev,
          isSubmitting: false,
          error: `Failed to execute transaction: ${(error as Error).message}`,
        }))
      }
    },
    [state.signatures, requiredSignatures]
  )

  /**
   * Reset state
   */
  const reset = useCallback(() => {
    setState({
      signatures: [],
      isComplete: false,
      isSubmitting: false,
      txHash: null,
      error: null,
    })
  }, [])

  return {
    state,
    addSignature,
    submitBatch,
    reset,
  }
}

