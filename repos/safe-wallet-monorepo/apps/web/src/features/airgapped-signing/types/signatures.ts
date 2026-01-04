/**
 * Signature Types
 */

/**
 * Parsed Ethereum Signature
 */
export interface ParsedSignature {
  r: string // first 32 bytes
  s: string // second 32 bytes
  v: number // recovery id (27 or 28)
  signer: string // recovered signer address
  signature: string // full signature (0x + r + s + v)
}

/**
 * Signature Collection Status
 */
export interface SignatureStatus {
  safeTxHash: string
  signatures: ParsedSignature[]
  threshold: number
  collected: number
  isComplete: boolean
}

