/**
 * Batch Transaction Service
 *
 * Handles batch submission of signed transactions to RPC
 */

import { ethers } from 'ethers'

export interface BatchTransactionRequest {
  chainId: number
  safeAddress: string
  transactions: {
    to: string
    value: string
    data: string
    operation: number
    nonce: number
  }[]
  signatures: {
    signer: string
    signature: string
  }[]
}

export interface BatchTransactionResult {
  success: boolean
  txHashes?: string[]
  error?: string
  details?: any
}

export class BatchTransactionService {
  /**
   * Submit batch of raw transactions via RPC
   */
  static async submitBatch(
    rpcUrl: string,
    request: BatchTransactionRequest
  ): Promise<BatchTransactionResult> {
    try {
      console.log('Submitting batch transactions to RPC:', rpcUrl)
      console.log('Chain ID:', request.chainId)
      console.log('Safe Address:', request.safeAddress)
      console.log('Transactions:', request.transactions.length)
      console.log('Signatures:', request.signatures.length)

      // Prepare batch RPC requests
      const batchRequests = request.transactions.map((tx, index) => ({
        method: 'eth_sendRawTransaction',
        params: [this.encodeTransaction(tx, request.signatures)],
        id: index + 1,
        jsonrpc: '2.0',
      }))

      console.log('Batch requests:', batchRequests)

      // Send batch request
      const response = await fetch(rpcUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(batchRequests),
      })

      if (!response.ok) {
        throw new Error(`RPC request failed: ${response.status} ${response.statusText}`)
      }

      const results = await response.json()
      console.log('RPC batch response:', results)

      // Extract transaction hashes
      const txHashes: string[] = []
      const errors: any[] = []

      if (Array.isArray(results)) {
        results.forEach((result) => {
          if (result.error) {
            errors.push(result.error)
          } else if (result.result) {
            txHashes.push(result.result)
          }
        })
      }

      if (errors.length > 0) {
        console.error('Some transactions failed:', errors)
        return {
          success: false,
          error: `${errors.length} transaction(s) failed`,
          details: errors,
        }
      }

      console.log('✅ All transactions submitted successfully')
      console.log('Transaction hashes:', txHashes)

      return {
        success: true,
        txHashes,
      }
    } catch (error) {
      console.error('Batch submission error:', error)
      return {
        success: false,
        error: (error as Error).message,
      }
    }
  }

  /**
   * Encode transaction with signatures for eth_sendRawTransaction
   * Note: This is a simplified version. For Safe, you'd typically use execTransaction
   */
  private static encodeTransaction(
    tx: {
      to: string
      value: string
      data: string
      operation: number
      nonce: number
    },
    signatures: { signer: string; signature: string }[]
  ): string {
    // For Safe multisig, we need to encode the execTransaction call
    // This is a placeholder - actual implementation depends on Safe contract version

    // Safe execTransaction signature:
    // execTransaction(address to, uint256 value, bytes data, uint8 operation, uint256 safeTxGas,
    //                 uint256 baseGas, uint256 gasPrice, address gasToken, address refundReceiver,
    //                 bytes signatures)

    const safeInterface = new ethers.Interface([
      'function execTransaction(address to, uint256 value, bytes data, uint8 operation, uint256 safeTxGas, uint256 baseGas, uint256 gasPrice, address gasToken, address refundReceiver, bytes signatures) returns (bool)',
    ])

    // Combine signatures (sorted by signer address)
    const sortedSignatures = signatures
      .sort((a, b) => a.signer.toLowerCase().localeCompare(b.signer.toLowerCase()))
      .map((s) => s.signature)
      .join('')
      .replace(/0x/g, '') // Remove all 0x prefixes except first

    const combinedSignatures = '0x' + sortedSignatures

    // Encode the execTransaction call
    return safeInterface.encodeFunctionData('execTransaction', [
      tx.to,
      tx.value,
      tx.data,
      tx.operation,
      0, // safeTxGas
      0, // baseGas
      0, // gasPrice
      ethers.ZeroAddress, // gasToken
      ethers.ZeroAddress, // refundReceiver
      combinedSignatures,
    ])
  }

  /**
   * Get RPC URL for chain
   */
  static getRpcUrl(chainId: number): string {
    const rpcUrls: Record<number, string> = {
      1: process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL || 'https://eth.llamarpc.com',
      2021: process.env.NEXT_PUBLIC_RONIN_SAIGON_RPC_URL || 'https://saigon-testnet.roninchain.com/rpc',
      // Add more chains as needed
    }

    return rpcUrls[chainId] || `https://rpc.ankr.com/eth`
  }

  /**
   * Submit via provider (alternative method)
   * Uses connected Ronin Wallet or MetaMask to execute Safe transaction
   */
  static async submitViaProvider(
    chainId: number,
    safeAddress: string,
    tx: {
      to: string
      value: string
      data: string
      operation: number
      nonce: number
    },
    signatures: { signer: string; signature: string }[]
  ): Promise<BatchTransactionResult> {
    try {
      // Get signer from connected Ronin Wallet or MetaMask
      // User must have wallet connected to pay gas fees
      if (typeof window !== 'undefined') {
        let walletProvider: any = null
        let walletName = ''

        // Priority 1: Ronin Wallet
        if ((window as any).ronin?.provider) {
          walletProvider = (window as any).ronin.provider
          walletName = 'Ronin Wallet'
          console.log('✅ Using Ronin Wallet')
        }
        // Priority 2: MetaMask (only if no Ronin)
        else if ((window as any).ethereum && !(window as any).ethereum.isPhantom) {
          walletProvider = (window as any).ethereum
          walletName = 'MetaMask'
          console.log('✅ Using MetaMask')
        }
        // Reject Phantom explicitly
        else if ((window as any).ethereum?.isPhantom) {
          throw new Error(
            '❌ Phantom wallet detected but not supported. Please use Ronin Wallet or MetaMask for this transaction.'
          )
        }

        if (!walletProvider) {
          throw new Error('No compatible wallet found. Please install and connect Ronin Wallet or MetaMask.')
        }

        console.log(`Using wallet: ${walletName}`)
        const browserProvider = new ethers.BrowserProvider(walletProvider)
        const signer = await browserProvider.getSigner()

        console.log('Connected wallet address:', await signer.getAddress())
        console.log('Executing Safe transaction via wallet...')

        // Create Safe contract instance
        const safeInterface = new ethers.Interface([
          'function execTransaction(address to, uint256 value, bytes data, uint8 operation, uint256 safeTxGas, uint256 baseGas, uint256 gasPrice, address gasToken, address refundReceiver, bytes signatures) returns (bool)',
        ])

        const safeContract = new ethers.Contract(safeAddress, safeInterface, signer)

        // Sort signatures by signer address (CRITICAL: Must be ascending order)
        const sortedSignatures = signatures.sort((a, b) => {
          const addrA = a.signer.toLowerCase()
          const addrB = b.signer.toLowerCase()
          return addrA < addrB ? -1 : addrA > addrB ? 1 : 0
        })

        console.log('Sorted signers:', sortedSignatures.map((s) => s.signer))

        // Adjust v value for eth_sign compatibility
        // When using wallet.signMessage(), signatures have v=27/28 but Safe expects v>30 for eth_sign
        const adjustedSignatures = sortedSignatures.map((s) => {
          // Signature format: 0x + r (64 hex) + s (64 hex) + v (2 hex)
          const r = s.signature.slice(2, 66) // 64 chars
          const sValue = s.signature.slice(66, 130) // 64 chars
          const v = parseInt(s.signature.slice(130, 132), 16) // Last byte

          // If v is 27 or 28, adjust to 31 or 32 for eth_sign
          let adjustedV = v
          if (v === 27 || v === 28) {
            adjustedV = v + 4 // 27 → 31, 28 → 32
            console.log(`Adjusted v for signer ${s.signer}:`, v, '→', adjustedV)
          }

          // Reconstruct signature with adjusted v
          const adjustedVHex = adjustedV.toString(16).padStart(2, '0')
          return r + sValue + adjustedVHex
        })

        const combinedSignatures = '0x' + adjustedSignatures.join('')

        console.log('Combined signatures length:', combinedSignatures.length, 'chars (expected:', 2 + signatures.length * 130, ')')
        console.log('Combined signatures:', combinedSignatures.slice(0, 100) + '...')

        // Execute transaction with manual gas limit to avoid estimation errors
        console.log('Executing Safe transaction...')
        console.log('Parameters:')
        console.log('  to:', tx.to)
        console.log('  value:', tx.value)
        console.log('  data:', tx.data)
        console.log('  operation:', tx.operation)
        console.log('  signatures:', combinedSignatures.slice(0, 50) + '...')

        const txResponse = await safeContract.execTransaction(
          tx.to,
          tx.value,
          tx.data,
          tx.operation,
          0, // safeTxGas
          0, // baseGas
          0, // gasPrice
          ethers.ZeroAddress, // gasToken
          ethers.ZeroAddress, // refundReceiver
          combinedSignatures,
          {
            gasLimit: 500000, // Manual gas limit to avoid estimation
          }
        )

        console.log('Transaction sent:', txResponse.hash)
        console.log('Waiting for confirmation...')

        const receipt = await txResponse.wait()
        console.log('Transaction confirmed:', receipt)

        return {
          success: true,
          txHashes: [txResponse.hash],
        }
      } else {
        throw new Error('No wallet provider found')
      }
    } catch (error: any) {
      console.error('Provider submission error:', error)

      // Handle specific Safe errors
      let errorMessage = (error as Error).message

      if (error.reason) {
        // Parse Safe error codes
        const safeErrors: Record<string, string> = {
          'GS026': 'Invalid owner provided - Signers must be Safe owners',
          'GS020': 'Signatures data too short',
          'GS021': 'Invalid contract signature location: inside static part',
          'GS022': 'Invalid contract signature location: length not present',
          'GS023': 'Invalid contract signature location: data not complete',
          'GS024': 'Invalid contract signature provided',
          'GS025': 'Hash has not been approved',
          'GS013': 'Invalid operation - must be 0 (call) or 1 (delegatecall)',
        }

        const errorCode = error.reason
        const explanation = safeErrors[errorCode] || error.reason
        errorMessage = `Safe Error ${errorCode}: ${explanation}`

        console.error('Safe contract error:', errorCode)
        console.error('Explanation:', explanation)
        console.error('Full error:', error)
      }

      return {
        success: false,
        error: errorMessage,
      }
    }
  }
}

