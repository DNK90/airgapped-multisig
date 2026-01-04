/**
 * Create Safe POC Page
 *
 * URL: /create-safe-poc
 *
 * Tạo Safe wallet mới sử dụng deployed contracts trên Ronin Saigon
 */

import type { NextPage } from 'next'
import { useState } from 'react'
import { ethers } from 'ethers'

// Extend window to include ronin
declare global {
  interface Window {
    ronin?: {
      provider?: any
    }
  }
}

// Ronin Saigon deployed contracts
const RONIN_SAIGON_CONFIG = {
  chainId: 2021,
  rpcUrl: 'https://saigon-testnet.roninchain.com/rpc',
  contracts: {
    safeL2: '0xB764E37F9e5460826897Cd7476b5Ed95cf3929f4',
    proxyFactory: '0x88dd1A82B1f686d10D59df8CDDeb3050ffe34A92',
    fallbackHandler: '0x1041dbf0f228C6d0202fa16094cDA72B7Cf95399',
  },
}

// ProxyFactory ABI (only needed functions)
const PROXY_FACTORY_ABI = [
  'function createProxyWithNonce(address _singleton, bytes memory initializer, uint256 saltNonce) public returns (address proxy)',
  'event ProxyCreation(address indexed proxy, address singleton)',
]

// Safe ABI (for setup function)
const SAFE_ABI = [
  'function setup(address[] calldata _owners, uint256 _threshold, address to, bytes calldata data, address fallbackHandler, address paymentToken, uint256 payment, address payable paymentReceiver) external',
]

const CreateSafePOC: NextPage = () => {
  // Form state
  const [owners, setOwners] = useState(['', '', ''])
  const [threshold, setThreshold] = useState(2)
  const [saltNonce, setSaltNonce] = useState('12345')

  // Connection state
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null)
  const [signer, setSigner] = useState<ethers.Signer | null>(null)
  const [connected, setConnected] = useState(false)
  const [account, setAccount] = useState('')
  const [walletName, setWalletName] = useState('')

  // Creation state
  const [isCreating, setIsCreating] = useState(false)
  const [createdSafe, setCreatedSafe] = useState('')
  const [txHash, setTxHash] = useState('')
  const [error, setError] = useState('')

  /**
   * Connect Ronin Wallet
   */
  const handleConnect = async () => {
    try {
      // Check for Ronin Wallet
      if (!window.ronin?.provider) {
        alert(
          'Ronin Wallet not found!\n\n' +
            'Please install Ronin Wallet extension.\n' +
            'Download: https://wallet.roninchain.com'
        )
        return
      }

      console.log('Connecting to Ronin Wallet...')

      const browserProvider = new ethers.BrowserProvider(window.ronin.provider)

      // Request account access
      await browserProvider.send('eth_requestAccounts', [])

      // Switch to Ronin Saigon
      try {
        await browserProvider.send('wallet_switchEthereumChain', [
          { chainId: '0x7E5' }, // 2021 in hex
        ])
      } catch (switchError: any) {
        // Chain not added, add it
        if (switchError.code === 4902) {
          await browserProvider.send('wallet_addEthereumChain', [
            {
              chainId: '0x7E5',
              chainName: 'Ronin Saigon Testnet',
              nativeCurrency: {
                name: 'RON',
                symbol: 'RON',
                decimals: 18,
              },
              rpcUrls: [RONIN_SAIGON_CONFIG.rpcUrl],
              blockExplorerUrls: ['https://saigon-app.roninchain.com'],
            },
          ])
        } else {
          throw switchError
        }
      }

      const web3Signer = await browserProvider.getSigner()
      const address = await web3Signer.getAddress()

      setProvider(browserProvider)
      setSigner(web3Signer)
      setAccount(address)
      setWalletName('Ronin Wallet')
      setConnected(true)
      setError('')
    } catch (err) {
      console.error('Connect error:', err)
      setError(`Connection failed: ${(err as Error).message}`)
    }
  }

  /**
   * Create Safe wallet
   */
  const handleCreateSafe = async () => {
    if (!signer) {
      alert('Please connect wallet first!')
      return
    }

    // Validate owners
    const validOwners = owners.filter((addr) => addr && ethers.isAddress(addr))
    if (validOwners.length === 0) {
      alert('Please enter at least 1 valid owner address!')
      return
    }

    if (threshold > validOwners.length) {
      alert(`Threshold (${threshold}) cannot be greater than number of owners (${validOwners.length})!`)
      return
    }

    setIsCreating(true)
    setError('')
    setCreatedSafe('')
    setTxHash('')

    try {
      // 1. Encode Safe setup call
      const safeInterface = new ethers.Interface(SAFE_ABI)
      const setupData = safeInterface.encodeFunctionData('setup', [
        validOwners, // _owners
        threshold, // _threshold
        ethers.ZeroAddress, // to (no delegate call)
        '0x', // data
        RONIN_SAIGON_CONFIG.contracts.fallbackHandler, // fallbackHandler
        ethers.ZeroAddress, // paymentToken (no payment)
        0, // payment
        ethers.ZeroAddress, // paymentReceiver
      ])

      // 2. Create proxy via ProxyFactory
      const proxyFactory = new ethers.Contract(
        RONIN_SAIGON_CONFIG.contracts.proxyFactory,
        PROXY_FACTORY_ABI,
        signer
      )

      console.log('Creating Safe with:')
      console.log('  Owners:', validOwners)
      console.log('  Threshold:', threshold)
      console.log('  Salt nonce:', saltNonce)

      const tx = await proxyFactory.createProxyWithNonce(
        RONIN_SAIGON_CONFIG.contracts.safeL2, // singleton
        setupData, // initializer
        saltNonce // saltNonce
      )

      console.log('Transaction sent:', tx.hash)
      setTxHash(tx.hash)

      // Wait for confirmation
      const receipt = await tx.wait()
      console.log('Transaction confirmed:', receipt)

      // 3. Extract Safe address from ProxyCreation event
      const proxyCreationEvent = receipt.logs.find((log: any) => {
        try {
          const parsed = proxyFactory.interface.parseLog(log)
          return parsed?.name === 'ProxyCreation'
        } catch {
          return false
        }
      })

      if (proxyCreationEvent) {
        const parsed = proxyFactory.interface.parseLog(proxyCreationEvent)
        const safeAddress = parsed?.args[0] // proxy address
        setCreatedSafe(safeAddress)
        console.log('Safe created at:', safeAddress)
      } else {
        throw new Error('ProxyCreation event not found')
      }
    } catch (err) {
      console.error('Create Safe error:', err)
      setError(`Failed to create Safe: ${(err as Error).message}`)
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Create Safe POC</h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        Create a new Safe wallet on Ronin Saigon Testnet
      </p>

      {/* Connection Section */}
      <div style={{ marginBottom: '30px', padding: '20px', background: '#f5f5f5', borderRadius: '8px' }}>
        <h3>1. Connect Wallet</h3>
        {!connected ? (
          <button
            onClick={handleConnect}
            style={{
              padding: '12px 24px',
              background: '#12FF80',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Connect Ronin Wallet
          </button>
        ) : (
          <div>
            <p>
              ✅ Connected: <code>{account}</code>
            </p>
            <p style={{ fontSize: '14px', color: '#666' }}>
              Wallet: {walletName} | Network: Ronin Saigon Testnet (2021)
            </p>
          </div>
        )}
      </div>

      {/* Safe Configuration */}
      {connected && (
        <div style={{ marginBottom: '30px', padding: '20px', background: '#f5f5f5', borderRadius: '8px' }}>
          <h3>2. Configure Safe</h3>

          {/* Owners */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>Owners:</label>
            {owners.map((owner, index) => (
              <input
                key={index}
                type="text"
                value={owner}
                onChange={(e) => {
                  const newOwners = [...owners]
                  newOwners[index] = e.target.value
                  setOwners(newOwners)
                }}
                placeholder={`Owner ${index + 1} address (0x...)`}
                style={{
                  width: '100%',
                  padding: '10px',
                  marginBottom: '8px',
                  borderRadius: '4px',
                  border: '1px solid #ccc',
                  fontFamily: 'monospace',
                }}
              />
            ))}
            <button
              onClick={() => setOwners([...owners, ''])}
              style={{
                padding: '8px 16px',
                background: '#e0e0e0',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                marginTop: '8px',
              }}
            >
              + Add Owner
            </button>
          </div>

          {/* Threshold */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Threshold:</label>
            <input
              type="number"
              min="1"
              max={owners.filter((o) => o).length}
              value={threshold}
              onChange={(e) => setThreshold(parseInt(e.target.value))}
              style={{
                padding: '10px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                width: '100px',
              }}
            />
            <p style={{ fontSize: '14px', color: '#666', marginTop: '5px' }}>
              Number of required confirmations
            </p>
          </div>

          {/* Salt Nonce */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Salt Nonce:</label>
            <input
              type="text"
              value={saltNonce}
              onChange={(e) => setSaltNonce(e.target.value)}
              style={{
                padding: '10px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                width: '200px',
              }}
            />
            <p style={{ fontSize: '14px', color: '#666', marginTop: '5px' }}>
              Random number for unique Safe address
            </p>
          </div>

          {/* Create Button */}
          <button
            onClick={handleCreateSafe}
            disabled={isCreating}
            style={{
              padding: '12px 24px',
              background: isCreating ? '#ccc' : '#12FF80',
              border: 'none',
              borderRadius: '8px',
              cursor: isCreating ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
              fontSize: '16px',
            }}
          >
            {isCreating ? 'Creating Safe...' : 'Create Safe'}
          </button>
        </div>
      )}

      {/* Result Section */}
      {(createdSafe || txHash || error) && (
        <div style={{ padding: '20px', background: '#f5f5f5', borderRadius: '8px' }}>
          <h3>Result:</h3>

          {txHash && (
            <div style={{ marginBottom: '15px' }}>
              <strong>Transaction Hash:</strong>
              <p style={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>{txHash}</p>
              <a
                href={`https://saigon-app.roninchain.com/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#12FF80' }}
              >
                View on Explorer →
              </a>
            </div>
          )}

          {createdSafe && (
            <div style={{ marginBottom: '15px', padding: '15px', background: '#e8f5e9', borderRadius: '4px' }}>
              <strong>✅ Safe Created!</strong>
              <p style={{ fontFamily: 'monospace', fontSize: '18px', margin: '10px 0' }}>{createdSafe}</p>
              <a
                href={`https://saigon-app.roninchain.com/address/${createdSafe}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#12FF80' }}
              >
                View Safe on Explorer →
              </a>
            </div>
          )}

          {error && (
            <div style={{ padding: '15px', background: '#ffebee', borderRadius: '4px', color: '#c62828' }}>
              <strong>❌ Error:</strong>
              <p>{error}</p>
            </div>
          )}
        </div>
      )}

      {/* Contract Addresses */}
      <div style={{ marginTop: '30px', padding: '15px', background: '#f5f5f5', borderRadius: '8px' }}>
        <h4>Deployed Contracts (Ronin Saigon):</h4>
        <ul style={{ fontFamily: 'monospace', fontSize: '12px' }}>
          <li>SafeL2: {RONIN_SAIGON_CONFIG.contracts.safeL2}</li>
          <li>ProxyFactory: {RONIN_SAIGON_CONFIG.contracts.proxyFactory}</li>
          <li>FallbackHandler: {RONIN_SAIGON_CONFIG.contracts.fallbackHandler}</li>
        </ul>
      </div>
    </div>
  )
}

export default CreateSafePOC

