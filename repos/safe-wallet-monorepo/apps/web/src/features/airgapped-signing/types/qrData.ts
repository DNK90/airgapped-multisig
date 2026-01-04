/**
 * QR Code Data Types
 */

import type { SafeEIP712Data, SafeTxData } from './eip712'

/**
 * QR Code Payload for Safe Transactions
 * This is what gets encoded into the QR code
 */
export interface QRPayload {
  version: string // e.g., '1.0.0'
  network: number // chainId
  safe: string // Safe address
  transaction: SafeEIP712Data
  metadata?: {
    createdAt: number // timestamp
    createdBy: string // identifier
    description?: string
  }
}

/**
 * QR Transaction Payload (Simplified for POC)
 * Used for airgapped signing
 */
export interface QRTransactionPayload {
  chainId: number
  safeAddress: string
  transaction: SafeTxData
}

/**
 * QR Code Signature Payload
 * This is what the airgapped device returns after signing
 */
export interface QRSignaturePayload {
  signature: string // r + s + v format (0x...)
  signer: string // address of the signer
  chainId: number // network
  safeAddress: string // Safe address
  transaction?: SafeTxData // Full transaction data for execution
  metadata?: {
    signedAt?: number
    device?: string // e.g., 'Keystone Pro'
  }
}

