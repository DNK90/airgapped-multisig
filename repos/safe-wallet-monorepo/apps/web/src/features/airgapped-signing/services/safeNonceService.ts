/**
 * Safe Nonce Service - POC Version
 *
 * Get nonce directly from Safe contract on-chain (no API dependency)
 * Client-side only (no SSR)
 */

// Safe contract ABI (only nonce function)
const SAFE_ABI = ['function nonce() public view returns (uint256)']

// Default RPC URLs per chain
const DEFAULT_RPC_URLS: Record<number, string[]> = {
  1: ['https://eth-mainnet.g.alchemy.com/v2/demo'],
  5: ['https://eth-goerli.g.alchemy.com/v2/demo'],
  11155111: ['https://eth-sepolia.g.alchemy.com/v2/demo'],
  100: ['https://rpc.gnosischain.com'],
  137: ['https://polygon-rpc.com'],
  42161: ['https://arb1.arbitrum.io/rpc'],
  10: ['https://mainnet.optimism.io'],
  8453: ['https://mainnet.base.org'],
  43114: ['https://api.avax.network/ext/bc/C/rpc'],
  56: ['https://bsc-dataseed.binance.org'],
  2021: ['https://saigon-testnet.roninchain.com/rpc'], // Ronin Saigon (official only)
  2020: ['https://api.roninchain.com/rpc'], // Ronin Mainnet
}

/**
 * Get RPC URLs for chain (with fallbacks)
 */
function getRpcUrls(chainId: number): string[] {
  // Try environment variable first
  const envUrl = process.env.NEXT_PUBLIC_SAFE_RPC_URL
  if (envUrl) {
    return [envUrl]
  }

  // Fallback to default URLs
  const urls = DEFAULT_RPC_URLS[chainId]
  if (!urls || urls.length === 0) {
    throw new Error(`Chain ID ${chainId} not supported`)
  }

  return urls
}

export class SafeNonceService {
  /**
   * Get nonce directly from Safe contract with RPC fallback
   */
  static async getNonceFromContract(safeAddress: string, chainId: number): Promise<number> {
    // Client-side only - dynamic import ethers
    if (typeof window === 'undefined') {
      throw new Error('SafeNonceService can only be used on client side')
    }

    const { ethers } = await import('ethers')

    // Get RPC URLs (with fallbacks)
    const rpcUrls = getRpcUrls(chainId)

    let lastError: Error | null = null

    // Try each RPC URL until one works
    for (let i = 0; i < rpcUrls.length; i++) {
      const rpcUrl = rpcUrls[i]

      try {
        console.log(`Attempting to fetch nonce from RPC ${i + 1}/${rpcUrls.length}: ${rpcUrl}`)

        // Create provider with timeout
        const provider = new ethers.JsonRpcProvider(rpcUrl, chainId, {
          staticNetwork: true,
        })

        // Create Safe contract instance
        const safeContract = new ethers.Contract(safeAddress, SAFE_ABI, provider)

        // Call nonce() function with timeout
        const noncePromise = safeContract.nonce()
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('RPC request timeout')), 10000)
        )

        const nonce = await Promise.race([noncePromise, timeoutPromise])

        console.log(`Successfully fetched nonce: ${nonce}`)
        return Number(nonce)
      } catch (error) {
        console.warn(`RPC ${i + 1} failed:`, error)
        lastError = error as Error

        // If not the last RPC, continue to next one
        if (i < rpcUrls.length - 1) {
          console.log(`Trying next RPC...`)
          continue
        }
      }
    }

    // All RPCs failed
    throw new Error(
      `Could not fetch nonce from Safe contract after trying ${rpcUrls.length} RPC(s). Last error: ${lastError?.message}`
    )
  }

  /**
   * Main function to get current nonce
   * POC: always use contract call (no API dependency)
   */
  static async getCurrentNonce(safeAddress: string, chainId: number): Promise<number> {
    // Client-side only check
    if (typeof window === 'undefined') {
      throw new Error('getCurrentNonce can only be called on client side')
    }

    const { ethers } = await import('ethers')

    // Validate Safe address
    if (!ethers.isAddress(safeAddress)) {
      throw new Error('Invalid Safe address')
    }

    // Get nonce from contract
    return this.getNonceFromContract(safeAddress, chainId)
  }

  /**
   * Check if chain is supported
   */
  static isSupportedChain(chainId: number): boolean {
    return chainId in DEFAULT_RPC_URLS
  }

  /**
   * Get list of supported chains
   */
  static getSupportedChains(): number[] {
    return Object.keys(DEFAULT_RPC_URLS).map(Number)
  }
}

