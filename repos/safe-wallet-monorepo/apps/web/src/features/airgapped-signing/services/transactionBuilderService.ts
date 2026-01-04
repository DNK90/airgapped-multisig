/**
 * Transaction Builder Service
 *
 * Handles encoding of Safe transactions with custom data
 * Supports simple transfers and contract interactions
 */

import { ethers } from 'ethers'

export interface SimpleTransferData {
  recipient: string
  amount: string // in ETH
}

export interface ContractCallData {
  contractAddress: string
  abi: string // JSON string
  functionName: string
  parameters: unknown[]
  value?: string // optional ETH value for payable functions
}

export interface EncodedTransactionData {
  to: string
  value: string // in wei
  data: string
  operation: number // 0 = Call, 1 = DelegateCall
}

export class TransactionBuilderService {
  /**
   * Create simple ETH transfer transaction
   */
  static encodeSimpleTransfer(transfer: SimpleTransferData): EncodedTransactionData {
    // Validate recipient address
    if (!ethers.isAddress(transfer.recipient)) {
      throw new Error('Invalid recipient address')
    }

    // Parse and validate amount
    let amountWei: bigint
    try {
      amountWei = ethers.parseEther(transfer.amount)
    } catch {
      throw new Error('Invalid amount format')
    }

    if (amountWei <= 0n) {
      throw new Error('Amount must be greater than 0')
    }

    return {
      to: transfer.recipient,
      value: amountWei.toString(),
      data: '0x',
      operation: 0, // Call
    }
  }

  /**
   * Encode contract function call
   */
  static encodeContractCall(call: ContractCallData): EncodedTransactionData {
    // Validate contract address
    if (!ethers.isAddress(call.contractAddress)) {
      throw new Error('Invalid contract address')
    }

    // Parse ABI
    let contractInterface: ethers.Interface
    try {
      const abiArray = JSON.parse(call.abi)
      contractInterface = new ethers.Interface(abiArray)
    } catch {
      throw new Error('Invalid ABI format')
    }

    // Get function fragment
    const fragment = contractInterface.getFunction(call.functionName)
    if (!fragment) {
      throw new Error(`Function "${call.functionName}" not found in ABI`)
    }

    // Encode function call
    let encodedData: string
    try {
      encodedData = contractInterface.encodeFunctionData(call.functionName, call.parameters)
    } catch (error) {
      throw new Error(`Failed to encode function call: ${(error as Error).message}`)
    }

    // Parse value if provided
    let valueWei = '0'
    if (call.value) {
      try {
        const parsedValue = ethers.parseEther(call.value)
        valueWei = parsedValue.toString()
      } catch {
        throw new Error('Invalid value format')
      }
    }

    return {
      to: call.contractAddress,
      value: valueWei,
      data: encodedData,
      operation: 0, // Call (we can extend for DelegateCall later)
    }
  }

  /**
   * Parse ABI and extract function signatures
   */
  static parseFunctions(abi: string): Array<{
    name: string
    inputs: Array<{ name: string; type: string }>
    stateMutability: string
  }> {
    try {
      const abiArray = JSON.parse(abi)
      const contractInterface = new ethers.Interface(abiArray)

      return contractInterface.fragments
        .filter((f) => f.type === 'function')
        .map((f) => {
          const func = f as ethers.FunctionFragment
          return {
            name: func.name,
            inputs: func.inputs.map((input) => ({
              name: input.name || 'param',
              type: input.type,
            })),
            stateMutability: func.stateMutability,
          }
        })
    } catch {
      throw new Error('Failed to parse ABI')
    }
  }

  /**
   * Validate Ethereum address
   */
  static isValidAddress(address: string): boolean {
    return ethers.isAddress(address)
  }

  /**
   * Format wei to ETH for display
   */
  static formatWeiToEth(wei: string): string {
    try {
      return ethers.formatEther(wei)
    } catch {
      return '0'
    }
  }

  /**
   * Parse ETH to wei
   */
  static parseEthToWei(eth: string): string {
    try {
      return ethers.parseEther(eth).toString()
    } catch {
      throw new Error('Invalid ETH amount')
    }
  }
}

