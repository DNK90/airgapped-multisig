/**
 * QR Code Generation Demo
 *
 * Demonstrates the complete QR code generation workflow
 * Run this to test Milestone 2 implementation
 */

import { TransactionBuilderService } from '../services/transactionBuilderService'
import { QRCodeService } from '../services/qrCodeService'
import { EIP712Service } from '../services/eip712Service'
import type { QRPayload } from '../types/qrData'
import type { SafeTxData } from '../types/eip712'

/**
 * Demo 1: Simple ETH Transfer
 */
export async function demoSimpleTransfer() {
  console.log('=== Demo 1: Simple ETH Transfer ===')

  // Step 1: Build transaction
  const txData = TransactionBuilderService.encodeSimpleTransfer({
    recipient: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
    amount: '1.5',
  })

  console.log('Transaction Data:', txData)

  // Step 2: Create Safe transaction
  const safeTx: SafeTxData = {
    ...txData,
    safeTxGas: '0',
    baseGas: '0',
    gasPrice: '0',
    gasToken: '0x0000000000000000000000000000000000000000',
    refundReceiver: '0x0000000000000000000000000000000000000000',
    nonce: 5,
  }

  // Step 3: Create EIP-712 data
  const chainId = 1 // Ethereum Mainnet
  const safeAddress = '0x1234567890123456789012345678901234567890'
  const eip712Data = EIP712Service.createEIP712Data(chainId, safeAddress, safeTx)

  console.log('EIP-712 Hash:', EIP712Service.calculateSafeTxHash(chainId, safeAddress, safeTx))

  // Step 4: Create QR payload
  const payload: QRPayload = {
    version: '1.0.0',
    network: chainId,
    safe: safeAddress,
    transaction: eip712Data,
    metadata: {
      createdAt: Date.now(),
      createdBy: 'Safe Wallet Web Demo',
    },
  }

  // Step 5: Generate QR code
  try {
    const qrDataUrl = await QRCodeService.generateTransactionQR(payload)
    console.log('QR Code Generated:', qrDataUrl.slice(0, 50) + '...')
    console.log('Payload size:', new Blob([JSON.stringify(payload)]).size, 'bytes')
    return qrDataUrl
  } catch (error) {
    console.error('QR Generation failed:', error)
    throw error
  }
}

/**
 * Demo 2: ERC20 Transfer (Contract Call)
 */
export async function demoERC20Transfer() {
  console.log('\n=== Demo 2: ERC20 Transfer ===')

  const erc20Abi = JSON.stringify([
    {
      type: 'function',
      name: 'transfer',
      inputs: [
        { name: 'recipient', type: 'address' },
        { name: 'amount', type: 'uint256' },
      ],
      outputs: [{ name: '', type: 'bool' }],
      stateMutability: 'nonpayable',
    },
  ])

  // Step 1: Build transaction
  const txData = TransactionBuilderService.encodeContractCall({
    contractAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', // USDC
    abi: erc20Abi,
    functionName: 'transfer',
    parameters: [
      '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
      '1000000', // 1 USDC (6 decimals)
    ],
  })

  console.log('Transaction Data:', txData)
  console.log('Encoded Data:', txData.data)

  // Step 2: Create Safe transaction
  const safeTx: SafeTxData = {
    ...txData,
    safeTxGas: '0',
    baseGas: '0',
    gasPrice: '0',
    gasToken: '0x0000000000000000000000000000000000000000',
    refundReceiver: '0x0000000000000000000000000000000000000000',
    nonce: 6,
  }

  // Step 3: Generate QR
  const chainId = 1
  const safeAddress = '0x1234567890123456789012345678901234567890'
  const eip712Data = EIP712Service.createEIP712Data(chainId, safeAddress, safeTx)

  const payload: QRPayload = {
    version: '1.0.0',
    network: chainId,
    safe: safeAddress,
    transaction: eip712Data,
    metadata: {
      createdAt: Date.now(),
      createdBy: 'Safe Wallet Web Demo',
      description: 'USDC Transfer',
    },
  }

  try {
    const qrDataUrl = await QRCodeService.generateTransactionQR(payload)
    console.log('QR Code Generated:', qrDataUrl.slice(0, 50) + '...')
    console.log('Payload size:', new Blob([JSON.stringify(payload)]).size, 'bytes')
    return qrDataUrl
  } catch (error) {
    console.error('QR Generation failed:', error)
    throw error
  }
}

/**
 * Demo 3: ABI Parsing
 */
export function demoABIParsing() {
  console.log('\n=== Demo 3: ABI Parsing ===')

  const erc20Abi = JSON.stringify([
    {
      type: 'function',
      name: 'transfer',
      inputs: [
        { name: 'recipient', type: 'address' },
        { name: 'amount', type: 'uint256' },
      ],
      stateMutability: 'nonpayable',
    },
    {
      type: 'function',
      name: 'approve',
      inputs: [
        { name: 'spender', type: 'address' },
        { name: 'amount', type: 'uint256' },
      ],
      stateMutability: 'nonpayable',
    },
    {
      type: 'function',
      name: 'balanceOf',
      inputs: [{ name: 'account', type: 'address' }],
      stateMutability: 'view',
    },
  ])

  const functions = TransactionBuilderService.parseFunctions(erc20Abi)
  console.log('Parsed Functions:')
  functions.forEach((fn) => {
    console.log(`  ${fn.name}(${fn.inputs.map((i) => `${i.type} ${i.name}`).join(', ')}) - ${fn.stateMutability}`)
  })
}

/**
 * Run all demos
 */
export async function runAllDemos() {
  console.log('🚀 Running QR Code Generation Demos\n')

  try {
    await demoSimpleTransfer()
    await demoERC20Transfer()
    demoABIParsing()

    console.log('\n✅ All demos completed successfully!')
  } catch (error) {
    console.error('\n❌ Demo failed:', error)
  }
}

// Export for testing
export const demos = {
  demoSimpleTransfer,
  demoERC20Transfer,
  demoABIParsing,
  runAllDemos,
}

