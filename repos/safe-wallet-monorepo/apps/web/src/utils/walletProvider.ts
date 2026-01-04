/**
 * Wallet Provider Utilities
 *
 * Helper functions to detect and select correct EVM wallet
 * Handles multiple wallet extensions (MetaMask, Phantom, etc.)
 */

/**
 * Get the correct Ethereum provider
 *
 * Priority:
 * 1. MetaMask (if available)
 * 2. Any non-Phantom EVM wallet
 * 3. Reject if only Phantom found
 */
export function getEthereumProvider(): any | null {
  if (!window.ethereum) {
    return null
  }

  // Multiple wallets installed
  if ((window.ethereum as any).providers) {
    const providers = (window.ethereum as any).providers

    // Try to find MetaMask
    const metamask = providers.find((p: any) => p.isMetaMask && !p.isPhantom)
    if (metamask) {
      console.log('Using MetaMask provider')
      return metamask
    }

    // Fallback to any non-Phantom provider
    const nonPhantom = providers.find((p: any) => !p.isPhantom)
    if (nonPhantom) {
      console.log('Using non-Phantom EVM provider:', nonPhantom)
      return nonPhantom
    }

    // Only Phantom available
    console.warn('Only Phantom wallet found. Phantom is for Solana, not EVM.')
    return null
  }

  // Single provider - check if it's Phantom
  if ((window.ethereum as any).isPhantom) {
    console.warn('Phantom wallet detected. Please use MetaMask or another EVM wallet.')
    return null
  }

  // Single EVM provider
  console.log('Using default window.ethereum provider')
  return window.ethereum
}

/**
 * Check if MetaMask is installed
 */
export function isMetaMaskInstalled(): boolean {
  if (!window.ethereum) return false

  if ((window.ethereum as any).providers) {
    return (window.ethereum as any).providers.some((p: any) => p.isMetaMask && !p.isPhantom)
  }

  return (window.ethereum as any).isMetaMask && !(window.ethereum as any).isPhantom
}

/**
 * Check if any EVM wallet is installed (excluding Phantom)
 */
export function isEVMWalletInstalled(): boolean {
  return getEthereumProvider() !== null
}

/**
 * Get wallet name
 */
export function getWalletName(provider?: any): string {
  const p = provider || getEthereumProvider()
  if (!p) return 'Unknown'

  if (p.isMetaMask) return 'MetaMask'
  if (p.isCoinbaseWallet) return 'Coinbase Wallet'
  if (p.isRabby) return 'Rabby'
  if (p.isBraveWallet) return 'Brave Wallet'
  if (p.isPhantom) return 'Phantom (Solana only)'

  return 'EVM Wallet'
}

