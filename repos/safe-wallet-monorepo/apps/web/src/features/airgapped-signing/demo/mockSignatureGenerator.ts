/**
 * Mock Signature Generator for Testing
 *
 * Generate mock signature QR code data for testing signature collection
 */

import { ethers } from 'ethers'
import { EIP712Service } from '../services/eip712Service'
import type { SafeTxData } from '../types/eip712'
import type { QRSignaturePayload } from '../types/qrData'

export class MockSignatureGenerator {
  /**
   * Generate a mock signature for testing
   */
  static async generateMockSignature(
    txData: SafeTxData,
    chainId: number,
    safeAddress: string,
    privateKey?: string
  ): Promise<QRSignaturePayload> {
    // Use provided private key or generate random one
    const wallet = privateKey ? new ethers.Wallet(privateKey) : ethers.Wallet.createRandom()

    // Get Safe transaction hash
    const txHash = EIP712Service.calculateSafeTxHash(chainId, safeAddress, txData)

    // Sign the hash
    const signature = await wallet.signMessage(ethers.getBytes(txHash))

    // Create signature payload
    const payload: QRSignaturePayload = {
      version: '1.0.0',
      signature,
      txHash,
      signer: wallet.address,
      metadata: {
        signedAt: Date.now(),
        device: 'MockWallet',
      },
    }

    return payload
  }

  /**
   * Generate multiple mock signatures for multi-sig testing
   */
  static async generateMultipleSignatures(
    txData: SafeTxData,
    chainId: number,
    safeAddress: string,
    count: number
  ): Promise<QRSignaturePayload[]> {
    const signatures: QRSignaturePayload[] = []

    for (let i = 0; i < count; i++) {
      const sig = await this.generateMockSignature(txData, chainId, safeAddress)
      signatures.push(sig)
    }

    return signatures
  }

  /**
   * Generate signature with specific signer address (for testing)
   */
  static async generateSignatureFromSeed(
    txData: SafeTxData,
    chainId: number,
    safeAddress: string,
    seed: string
  ): Promise<QRSignaturePayload> {
    // Create deterministic wallet from seed
    const mnemonic = ethers.Mnemonic.fromEntropy(ethers.id(seed))
    const wallet = ethers.HDNodeWallet.fromPhrase(mnemonic.phrase)

    return this.generateMockSignature(txData, chainId, safeAddress, wallet.privateKey)
  }

  /**
   * Create QR code data string from signature payload
   */
  static toQRString(payload: QRSignaturePayload): string {
    return JSON.stringify(payload, null, 2)
  }

  /**
   * Generate a complete mock transaction + signature for testing
   */
  static async generateCompleteTestData() {
    const chainId = 1
    const safeAddress = '0x1234567890123456789012345678901234567890'

    const txData: SafeTxData = {
      to: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
      value: '1000000000000000000', // 1 ETH
      data: '0x',
      operation: 0,
      safeTxGas: '0',
      baseGas: '0',
      gasPrice: '0',
      gasToken: ethers.ZeroAddress,
      refundReceiver: ethers.ZeroAddress,
      nonce: 5,
    }

    const signature = await this.generateMockSignature(txData, chainId, safeAddress)

    return {
      txData,
      chainId,
      safeAddress,
      signature,
      qrData: this.toQRString(signature),
    }
  }
}

// Demo function for browser console
export async function demoSignatureGeneration() {
  console.log('=== Mock Signature Generation Demo ===\n')

  const testData = await MockSignatureGenerator.generateCompleteTestData()

  console.log('Transaction Data:')
  console.log(testData.txData)

  console.log('\nSignature Payload:')
  console.log(testData.signature)

  console.log('\nQR Code Data (Copy this to test):')
  console.log(testData.qrData)

  console.log('\n✅ Copy the QR data above and paste it into a text file')
  console.log('Then generate a QR code from it using any QR generator')
  console.log('Finally, scan it with the /airgapped-scanner or /airgapped-collector page')

  return testData
}

