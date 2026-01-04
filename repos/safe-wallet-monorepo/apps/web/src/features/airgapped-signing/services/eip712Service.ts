/**
 * EIP-712 Service
 *
 * Handles EIP-712 typed data signing for Safe transactions
 * Reference: https://eips.ethereum.org/EIPS/eip-712
 */

import { TypedDataEncoder, verifyTypedData } from 'ethers'
import type { SafeEIP712Data, SafeTxData, EIP712Domain } from '../types/eip712'
import { SAFE_TX_TYPES } from '../types/eip712'

export class EIP712Service {
  /**
   * Calculate EIP-712 hash for Safe transaction
   * This is what the airgapped device will sign
   *
   * @param chainId - Network chain ID
   * @param safeAddress - Safe contract address
   * @param safeTx - Safe transaction data
   * @returns EIP-712 hash (0x...)
   */
  static calculateSafeTxHash(
    chainId: number,
    safeAddress: string,
    safeTx: SafeTxData
  ): string {
    const domain: EIP712Domain = {
      chainId,
      verifyingContract: safeAddress,
    }

    const hash = TypedDataEncoder.hash(
      domain,
      { SafeTx: SAFE_TX_TYPES.SafeTx },
      safeTx
    )

    return hash
  }

  /**
   * Create full EIP-712 data structure for QR code
   *
   * @param chainId - Network chain ID
   * @param safeAddress - Safe contract address
   * @param safeTx - Safe transaction data
   * @returns Complete EIP-712 data structure
   */
  static createEIP712Data(
    chainId: number,
    safeAddress: string,
    safeTx: SafeTxData
  ): SafeEIP712Data {
    const domain: EIP712Domain = {
      chainId,
      verifyingContract: safeAddress,
    }

    return {
      types: SAFE_TX_TYPES,
      domain,
      primaryType: 'SafeTx',
      message: safeTx,
    }
  }

  /**
   * Verify that a signature is valid for given EIP-712 data
   *
   * @param eip712Data - EIP-712 data structure
   * @param signature - Signature to verify (0x...)
   * @param expectedSigner - Expected signer address
   * @returns true if signature is valid
   */
  static verifySignature(
    eip712Data: SafeEIP712Data,
    signature: string,
    expectedSigner: string
  ): boolean {
    try {
      const recoveredAddress = verifyTypedData(
        eip712Data.domain,
        { SafeTx: eip712Data.types.SafeTx },
        eip712Data.message,
        signature
      )

      return recoveredAddress.toLowerCase() === expectedSigner.toLowerCase()
    } catch (error) {
      console.error('Signature verification failed:', error)
      return false
    }
  }

  /**
   * Recover signer address from signature
   *
   * @param eip712Data - EIP-712 data structure
   * @param signature - Signature (0x...)
   * @returns Recovered signer address
   */
  static recoverSigner(
    eip712Data: SafeEIP712Data,
    signature: string
  ): string {
    return verifyTypedData(
      eip712Data.domain,
      { SafeTx: eip712Data.types.SafeTx },
      eip712Data.message,
      signature
    )
  }
}

