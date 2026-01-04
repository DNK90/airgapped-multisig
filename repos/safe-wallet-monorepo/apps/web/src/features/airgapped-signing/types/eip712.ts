/**
 * EIP-712 Type Definitions for Safe Transactions
 * Based on Safe Protocol: https://github.com/safe-global/safe-contracts
 *
 * Reference: https://eips.ethereum.org/EIPS/eip-712
 */

export interface EIP712Domain {
  chainId: number
  verifyingContract: string
}

export interface SafeTxEIP712Types {
  EIP712Domain: Array<{ name: string; type: string }>
  SafeTx: Array<{ name: string; type: string }>
}

/**
 * Safe Transaction EIP-712 Type Structure
 * Must match exactly with Safe smart contract
 */
export const SAFE_TX_TYPES: SafeTxEIP712Types = {
  EIP712Domain: [
    { name: 'chainId', type: 'uint256' },
    { name: 'verifyingContract', type: 'address' },
  ],
  SafeTx: [
    { name: 'to', type: 'address' },
    { name: 'value', type: 'uint256' },
    { name: 'data', type: 'bytes' },
    { name: 'operation', type: 'uint8' },
    { name: 'safeTxGas', type: 'uint256' },
    { name: 'baseGas', type: 'uint256' },
    { name: 'gasPrice', type: 'uint256' },
    { name: 'gasToken', type: 'address' },
    { name: 'refundReceiver', type: 'address' },
    { name: 'nonce', type: 'uint256' },
  ],
}

/**
 * Safe Transaction Data Structure
 */
export interface SafeTxData {
  to: string
  value: string
  data: string
  operation: number
  safeTxGas: string
  baseGas: string
  gasPrice: string
  gasToken: string
  refundReceiver: string
  nonce: number
}

/**
 * Complete EIP-712 Data Structure
 */
export interface SafeEIP712Data {
  types: SafeTxEIP712Types
  domain: EIP712Domain
  primaryType: 'SafeTx'
  message: SafeTxData
}

