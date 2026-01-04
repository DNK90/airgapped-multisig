/**
 * Signature Collection POC Test Page
 *
 * URL: /airgapped-collector
 *
 * This page tests signature collection workflow.
 */

import type { NextPage } from 'next'
import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import { QRCodeScanner } from '@/features/airgapped-signing/components/QRCodeScanner'
import { SignatureCollector } from '@/features/airgapped-signing/components/SignatureCollector'
import { useSignatureCollection } from '@/features/airgapped-signing/hooks/useSignatureCollection'
import { BatchTransactionService } from '@/features/airgapped-signing/services/batchTransactionService'

// Extend window for Ronin Wallet
declare global {
  interface Window {
    ronin?: {
      provider?: any
    }
  }
}

const AirgappedCollectorPage: NextPage = () => {
  const [showScanner, setShowScanner] = useState(false)
  const [showManualInput, setShowManualInput] = useState(false)
  const [manualInput, setManualInput] = useState('')
  const [threshold, setThreshold] = useState(2)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionResult, setSubmissionResult] = useState<{
    success: boolean
    txHashes?: string[]
    error?: string
  } | null>(null)

  // Wallet connection state
  const [walletConnected, setWalletConnected] = useState(false)
  const [walletAddress, setWalletAddress] = useState('')
  const [walletName, setWalletName] = useState('')

  // Safe owners state
  const [safeOwners, setSafeOwners] = useState<string[]>([])
  const [loadingOwners, setLoadingOwners] = useState(false)
  const [ownersError, setOwnersError] = useState('')

  // Signature verification state
  const [isVerifyingSignatures, setIsVerifyingSignatures] = useState(false)
  const [signatureVerificationResult, setSignatureVerificationResult] = useState<{
    valid: boolean
    error?: string
  } | null>(null)

  const {
    signatures,
    txHash,
    chainId,
    safeAddress,
    transactionData,
    isComplete,
    error,
    addSignature,
    removeSignature,
    reset,
    getFormattedSignatures,
    verifyAllSignatures,
    progress,
    remaining,
  } = useSignatureCollection(threshold)

  // Listen for wallet account changes
  useEffect(() => {
    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length > 0) {
        console.log('Wallet account changed to:', accounts[0])
        setWalletAddress(accounts[0])
      } else {
        setWalletConnected(false)
        setWalletAddress('')
        setWalletName('')
      }
    }

    if (window.ronin?.provider) {
      ;(window.ronin.provider as any).on?.('accountsChanged', handleAccountsChanged)
    } else if (window.ethereum) {
      ;(window.ethereum as any).on?.('accountsChanged', handleAccountsChanged)
    }

    return () => {
      if (window.ronin?.provider) {
        ;(window.ronin.provider as any).removeListener?.('accountsChanged', handleAccountsChanged)
      }
      if (window.ethereum) {
        ;(window.ethereum as any).removeListener?.('accountsChanged', handleAccountsChanged)
      }
    }
  }, [walletConnected])

  const handleConnectWallet = async () => {
    try {
      let provider: any = null
      let name = ''

      // Priority 1: Ronin Wallet
      if (window.ronin?.provider) {
        provider = window.ronin.provider
        name = 'Ronin Wallet'
      }
      // Priority 2: MetaMask (avoid Phantom)
      else if (window.ethereum && !(window.ethereum as any).isPhantom) {
        provider = window.ethereum
        name = 'MetaMask'
      }
      // Reject Phantom
      else if ((window.ethereum as any)?.isPhantom) {
        alert('❌ Phantom wallet detected but not supported.\nPlease use Ronin Wallet or MetaMask.')
        return
      }

      if (!provider) {
        alert('No wallet found.\nPlease install Ronin Wallet or MetaMask.')
        return
      }

      console.log('Connecting to:', name)

      const ethersProvider = new ethers.BrowserProvider(provider)
      const accounts = await ethersProvider.send('eth_requestAccounts', [])

      if (accounts.length > 0) {
        setWalletConnected(true)
        setWalletAddress(accounts[0])
        setWalletName(name)
        console.log('✅ Connected:', accounts[0])
      }
    } catch (error) {
      console.error('Connection error:', error)
      alert('Failed to connect wallet: ' + (error as Error).message)
    }
  }

  const handleDisconnectWallet = () => {
    setWalletConnected(false)
    setWalletAddress('')
    setWalletName('')
  }

  const fetchSafeOwners = async () => {
    if (!safeAddress || !chainId) {
      setOwnersError('Missing Safe address or chain ID')
      return
    }

    setLoadingOwners(true)
    setOwnersError('')

    try {
      console.log('Fetching Safe owners for:', safeAddress)

      // Get RPC URL for chain
      const rpcUrls: Record<number, string> = {
        1: process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL || 'https://eth.llamarpc.com',
        2021: process.env.NEXT_PUBLIC_RONIN_SAIGON_RPC_URL || 'https://saigon-testnet.roninchain.com/rpc',
      }

      const rpcUrl = rpcUrls[chainId] || `https://rpc.ankr.com/eth`
      const provider = new ethers.JsonRpcProvider(rpcUrl)

      // Safe contract ABI for getOwners()
      const safeAbi = [
        'function getOwners() view returns (address[])',
        'function getThreshold() view returns (uint256)',
      ]

      const safeContract = new ethers.Contract(safeAddress, safeAbi, provider)

      // Fetch owners and threshold
      const owners = await safeContract.getOwners()
      const contractThreshold = await safeContract.getThreshold()

      console.log('Safe owners:', owners)
      console.log('Safe threshold:', contractThreshold.toString())

      setSafeOwners(owners)

      // Update threshold if different
      if (signatures.length === 0 && Number(contractThreshold) !== threshold) {
        setThreshold(Number(contractThreshold))
        console.log('Updated threshold to match Safe contract:', contractThreshold.toString())
      }

      // Verify signers are owners
      const invalidSigners = signatures.filter(
        (sig) => !owners.some((owner: string) => owner.toLowerCase() === sig.signer.toLowerCase())
      )

      if (invalidSigners.length > 0) {
        console.warn('⚠️ WARNING: Some signers are NOT Safe owners:', invalidSigners.map(s => s.signer))
        setOwnersError(`Warning: ${invalidSigners.length} signer(s) are not Safe owners`)
      }

    } catch (error) {
      console.error('Failed to fetch Safe owners:', error)
      setOwnersError((error as Error).message)
    } finally {
      setLoadingOwners(false)
    }
  }

  const verifySignaturesOnChain = async () => {
    if (!safeAddress || !chainId || !transactionData) {
      alert('Missing Safe address, chain ID, or transaction data')
      return
    }

    if (signatures.length === 0) {
      alert('No signatures to verify')
      return
    }

    setIsVerifyingSignatures(true)
    setSignatureVerificationResult(null)

    try {
      console.log('=== Verifying Signatures On-Chain ===')
      console.log('Safe Address:', safeAddress)
      console.log('Chain ID:', chainId)
      console.log('Signatures:', signatures.length)

      // Get RPC URL
      const rpcUrls: Record<number, string> = {
        1: process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL || 'https://eth.llamarpc.com',
        2021: process.env.NEXT_PUBLIC_RONIN_SAIGON_RPC_URL || 'https://saigon-testnet.roninchain.com/rpc',
      }
      const rpcUrl = rpcUrls[chainId] || `https://rpc.ankr.com/eth`
      const provider = new ethers.JsonRpcProvider(rpcUrl)

      // Safe contract ABI
      const safeAbi = [
        'function checkNSignatures(address executor, bytes32 dataHash, bytes signatures, uint256 requiredSignatures) view',
        'function getTransactionHash(address to, uint256 value, bytes data, uint8 operation, uint256 safeTxGas, uint256 baseGas, uint256 gasPrice, address gasToken, address refundReceiver, uint256 nonce) view returns (bytes32)',
      ]

      const safeContract = new ethers.Contract(safeAddress, safeAbi, provider)

      // Calculate transaction hash
      const txHash = await safeContract.getTransactionHash(
        transactionData.to,
        transactionData.value,
        transactionData.data,
        transactionData.operation,
        transactionData.safeTxGas || 0,
        transactionData.baseGas || 0,
        transactionData.gasPrice || 0,
        transactionData.gasToken || ethers.ZeroAddress,
        transactionData.refundReceiver || ethers.ZeroAddress,
        transactionData.nonce
      )

      console.log('Transaction hash from contract:', txHash)

      // Sort and combine signatures (CRITICAL: Must match exact logic in submitViaProvider)
      // Safe requires signatures sorted by signer address in ASCENDING order
      console.log('Original signers order:', signatures.map(s => s.signer))

      const sortedSignatures = [...signatures]
        .sort((a, b) => {
          const addrA = a.signer.toLowerCase()
          const addrB = b.signer.toLowerCase()
          // Compare as hex strings (ascending order)
          if (addrA < addrB) return -1
          if (addrA > addrB) return 1
          return 0
        })

      console.log('Sorted signers order:', sortedSignatures.map(s => s.signer))

      // Validate signature format
      for (let i = 0; i < sortedSignatures.length; i++) {
        const sig = sortedSignatures[i]
        if (!sig.signature.startsWith('0x')) {
          console.error(`Signature ${i} missing 0x prefix:`, sig.signature)
          throw new Error(`Signature ${i} invalid format: missing 0x prefix`)
        }
        if (sig.signature.length !== 132) { // 0x + 130 hex chars (65 bytes)
          console.error(`Signature ${i} wrong length:`, sig.signature.length, 'expected 132')
          console.error('Signature:', sig.signature)
          throw new Error(`Signature ${i} invalid length: ${sig.signature.length} (expected 132)`)
        }
      }

      // Adjust v value for eth_sign compatibility
      // When using wallet.signMessage(), the signature is an eth_sign signature
      // Safe requires v > 30 for eth_sign (v += 4)
      const adjustedSignatures = sortedSignatures.map((s) => {
        const sigObj = ethers.Signature.from(s.signature)
        console.log('Original signature v:', sigObj.v)

        // Manually adjust the v byte in the signature
        // Signature format: 0x + r (64 chars) + s (64 chars) + v (2 chars) = 132 total
        const r = s.signature.slice(2, 66)   // 64 chars
        const sValue = s.signature.slice(66, 130)  // 64 chars
        const v = parseInt(s.signature.slice(130, 132), 16)  // Last byte

        // If v is 27 or 28, adjust to 31 or 32 for eth_sign
        let adjustedV = v
        if (v === 27 || v === 28) {
          adjustedV = v + 4 // 27 → 31, 28 → 32
          console.log('Adjusted v for eth_sign:', v, '→', adjustedV)
        }

        // Reconstruct signature: 0x + r + s + adjustedV
        const adjustedVHex = adjustedV.toString(16).padStart(2, '0')
        const adjustedSig = '0x' + r + sValue + adjustedVHex

        console.log('Adjusted signature:', adjustedSig.slice(0, 20) + '...' + adjustedSig.slice(-6))
        return adjustedSig
      })

      const combinedSignatures = '0x' + adjustedSignatures
        .map((sig) => sig.slice(2)) // Remove 0x prefix
        .join('')

      console.log('Combined signatures:', combinedSignatures.slice(0, 100) + '...')
      console.log('Combined signatures full:', combinedSignatures)
      console.log('Combined signatures length:', combinedSignatures.length, 'chars (expected:', 2 + threshold * 130, ')')
      console.log('Required signatures:', threshold)

      // Call checkNSignatures (will revert if invalid)
      await safeContract.checkNSignatures(
        ethers.ZeroAddress, // executor (can be 0 for view call)
        txHash,
        combinedSignatures,
        threshold
      )

      console.log('✅ Signatures verified successfully!')

      setSignatureVerificationResult({ valid: true })
      alert('✅ Signatures Verified!\n\nAll signatures are valid and from Safe owners.\nYou can now submit the transaction.')

    } catch (error: any) {
      console.error('❌ Signature verification failed:', error)

      let errorMessage = (error as Error).message

      // Parse Safe error codes
      if (error.reason) {
        const safeErrors: Record<string, string> = {
          'GS020': 'Signatures data too short',
          'GS026': 'Invalid owner provided - Not all signers are Safe owners',
          'GS021': 'Invalid contract signature location',
          'GS025': 'Hash has not been approved',
        }

        const errorCode = error.reason
        const explanation = safeErrors[errorCode] || error.reason
        errorMessage = `${errorCode}: ${explanation}`
      }

      setSignatureVerificationResult({ valid: false, error: errorMessage })
      alert(`❌ Signature Verification Failed!\n\n${errorMessage}\n\nPlease check:\n- All signers are Safe owners\n- Signatures are for the correct transaction\n- Threshold is correct`)

    } finally {
      setIsVerifyingSignatures(false)
    }
  }

  const handleScan = (qrData: string) => {
    const result = addSignature(qrData)

    if (result.success) {
      console.log('Signature added:', result.signature)
    } else {
      console.error('Failed to add signature:', result.error)
    }
  }

  const handleMultipleScan = (
    results: Array<{ data: string; file: File; success: boolean; error?: string }>
  ) => {
    let successCount = 0
    let failedCount = 0
    const details: string[] = []

    results.forEach((result) => {
      if (result.success) {
        const addResult = addSignature(result.data)
        if (addResult.success) {
          successCount++
          details.push(`✅ ${result.file.name}: Signature added`)
        } else {
          failedCount++
          details.push(`❌ ${result.file.name}: ${addResult.error}`)
        }
      } else {
        failedCount++
        details.push(`❌ ${result.file.name}: ${result.error}`)
      }
    })

    setShowScanner(false)

    // Show alert summary
    alert(
      `Batch Upload Complete!\n\n` +
        `✅ Success: ${successCount}\n` +
        `❌ Failed: ${failedCount}\n\n` +
        details.join('\n')
    )
  }

  const handleScanError = (err: Error) => {
    console.error('Scan error:', err)
  }

  const handleManualSubmit = () => {
    if (!manualInput.trim()) {
      alert('Please paste signature data')
      return
    }

    try {
      // Validate it's JSON
      JSON.parse(manualInput)

      const result = addSignature(manualInput)

      if (result.success) {
        console.log('Signature added from manual input:', result.signature)
        setManualInput('')
        setShowManualInput(false)
        alert('✅ Signature added successfully!')
      } else {
        alert(`❌ Failed to add signature: ${result.error}`)
      }
    } catch (e) {
      alert('❌ Invalid JSON format. Please paste valid signature data.')
    }
  }

  const handleSubmit = async () => {
    if (!isComplete) {
      alert('Not enough signatures yet')
      return
    }

    const allValid = verifyAllSignatures()
    if (!allValid) {
      alert('Signature verification failed!')
      return
    }

    if (!chainId || !safeAddress) {
      alert('Missing transaction context (chainId or safeAddress)')
      return
    }

    if (!walletConnected || !walletAddress) {
      alert('❌ Please connect wallet first!\n\nYou need to connect a wallet to pay gas fees for transaction execution.')
      return
    }

    setIsSubmitting(true)
    setSubmissionResult(null)

    try {
      console.log('=== Submitting Safe Transaction ===')
      console.log('Chain ID:', chainId)
      console.log('Safe Address:', safeAddress)
      console.log('Signatures:', signatures.length)
      console.log('Signers:', signatures.map(s => s.signer))
      console.log('Executor wallet:', walletAddress, `(${walletName})`)
      console.log('Transaction Data:', transactionData)

      // Validate transaction data
      if (!transactionData) {
        alert('❌ Missing transaction data!\n\nThe signature QR codes must include transaction data.\nPlease re-generate signatures from the scanner page.')
        setIsSubmitting(false)
        return
      }

      // Log warning about Safe owners
      console.warn('⚠️ IMPORTANT: All signers must be owners of the Safe contract')
      console.warn('⚠️ The connected wallet will pay gas fees but does not need to be a Safe owner')

      console.log('Transaction to execute:')
      console.log('  To:', transactionData.to)
      console.log('  Value:', transactionData.value)
      console.log('  Data:', transactionData.data)
      console.log('  Operation:', transactionData.operation)
      console.log('  Nonce:', transactionData.nonce)

      // Use provider method (requires wallet connection)
      const result = await BatchTransactionService.submitViaProvider(
        chainId,
        safeAddress,
        transactionData, // Use real transaction data
        signatures.map((sig) => ({
          signer: sig.signer,
          signature: sig.signature,
        }))
      )

      console.log('Submission result:', result)
      setSubmissionResult(result)

      if (result.success) {
        alert(
          `✅ Transaction submitted successfully!\n\n` +
            `TX Hashes:\n${result.txHashes?.join('\n')}\n\n` +
            `Check on block explorer.`
        )
      } else {
        alert(`❌ Transaction submission failed:\n${result.error}`)
      }
    } catch (error) {
      console.error('Submission error:', error)
      const errorMessage = (error as Error).message
      setSubmissionResult({
        success: false,
        error: errorMessage,
      })
      alert(`❌ Error:\n${errorMessage}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReset = () => {
    if (confirm('Clear all collected signatures?')) {
      reset()
      setShowScanner(false)
    }
  }

  return (
    <div style={{ padding: 20, maxWidth: 1200, margin: '0 auto' }}>
      <h1>Signature Collection POC</h1>
      <p>Testing multi-signature collection workflow for Safe transactions</p>

      {/* Configuration */}
      <section style={{ marginTop: 20, marginBottom: 40, padding: 20, background: '#f9f9f9', borderRadius: 8 }}>
        <h3 style={{ marginTop: 0 }}>Configuration</h3>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 8, fontWeight: 'bold' }}>
            Signature Threshold:
          </label>
          <input
            type="number"
            min="1"
            max="10"
            value={threshold}
            onChange={(e) => setThreshold(parseInt(e.target.value) || 1)}
            disabled={signatures.length > 0}
            style={{
              padding: '8px 12px',
              borderRadius: '4px',
              border: '1px solid #ccc',
              width: '100px',
            }}
          />
          <small style={{ display: 'block', marginTop: 4, color: '#666' }}>
            {signatures.length > 0
              ? 'Cannot change threshold after collecting signatures'
              : 'Number of signatures required to execute transaction'}
          </small>
        </div>

        {signatures.length > 0 && (
          <button
            onClick={handleReset}
            style={{
              padding: '8px 16px',
              background: '#fee',
              border: '1px solid #fcc',
              borderRadius: '4px',
              cursor: 'pointer',
              color: '#c00',
            }}
          >
            Reset All
          </button>
        )}
      </section>

      {/* Wallet Connection Section */}
      <section style={{ marginBottom: 40, padding: 20, background: walletConnected ? '#e8f5e9' : '#fff3cd', borderRadius: 8, border: `2px solid ${walletConnected ? '#12FF80' : '#ffc107'}` }}>
        <h3 style={{ marginTop: 0 }}>
          {walletConnected ? '✅ Wallet Connected' : '⚠️ Wallet Required for Execution'}
        </h3>

        {!walletConnected ? (
          <div>
            <p style={{ marginBottom: 16, color: '#666' }}>
              Connect your wallet to execute the Safe transaction after collecting signatures.
              <br />
              <strong>Note:</strong> The wallet will pay gas fees but does not need to be a Safe owner.
            </p>
            <button
              onClick={handleConnectWallet}
              style={{
                padding: '12px 24px',
                background: '#12FF80',
                border: 'none',
                borderRadius: 8,
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: 16,
              }}
            >
              Connect Wallet
            </button>
          </div>
        ) : (
          <div>
            <div style={{ marginBottom: 12 }}>
              <strong>Wallet:</strong> {walletName}
            </div>
            <div style={{ marginBottom: 12 }}>
              <strong>Address:</strong>{' '}
              <code style={{ background: '#f5f5f5', padding: '4px 8px', borderRadius: 4, fontSize: 12 }}>
                {walletAddress}
              </code>
            </div>
            <div style={{ marginBottom: 16, fontSize: 13, color: '#666' }}>
              💡 This wallet will pay gas fees when executing the transaction
            </div>
            <button
              onClick={handleDisconnectWallet}
              style={{
                padding: '8px 16px',
                background: '#f0f0f0',
                border: '1px solid #ccc',
                borderRadius: 4,
                cursor: 'pointer',
                fontSize: 14,
              }}
            >
              Disconnect Wallet
            </button>
          </div>
        )}
      </section>

      {/* Safe Owners Section */}
      {safeAddress && (
        <section style={{ marginBottom: 40, padding: 20, background: '#f9f9f9', borderRadius: 8, border: '1px solid #ddd' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ margin: 0 }}>Safe Contract Owners</h3>
            <button
              onClick={fetchSafeOwners}
              disabled={loadingOwners}
              style={{
                padding: '8px 16px',
                background: loadingOwners ? '#ccc' : '#12FF80',
                border: 'none',
                borderRadius: 4,
                cursor: loadingOwners ? 'not-allowed' : 'pointer',
                fontWeight: 'bold',
                fontSize: 14,
              }}
            >
              {loadingOwners ? 'Loading...' : safeOwners.length > 0 ? 'Refresh Owners' : 'Fetch Owners'}
            </button>
          </div>

          {ownersError && (
            <div style={{ padding: 12, background: '#fee', border: '1px solid #fcc', borderRadius: 4, marginBottom: 16, color: '#c00' }}>
              {ownersError}
            </div>
          )}

          {safeOwners.length > 0 ? (
            <div>
              <div style={{ marginBottom: 12, fontSize: 14, color: '#666' }}>
                Safe Address: <code style={{ background: '#fff', padding: '4px 8px', borderRadius: 4, fontSize: 12 }}>{safeAddress}</code>
              </div>
              <div style={{ marginBottom: 16, fontSize: 14, color: '#666' }}>
                <strong>Owners ({safeOwners.length}):</strong>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {safeOwners.map((owner, index) => {
                  const hasSigned = signatures.some(sig => sig.signer.toLowerCase() === owner.toLowerCase())
                  return (
                    <div
                      key={owner}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: 12,
                        background: hasSigned ? '#e8f5e9' : '#fff',
                        border: `1px solid ${hasSigned ? '#12FF80' : '#ddd'}`,
                        borderRadius: 4,
                      }}
                    >
                      <div style={{ fontSize: 18 }}>{hasSigned ? '✅' : '⏳'}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>
                          Owner {index + 1}
                        </div>
                        <code style={{ fontSize: 11, fontFamily: 'monospace' }}>
                          {owner}
                        </code>
                      </div>
                      {hasSigned && (
                        <div style={{ fontSize: 12, color: '#12FF80', fontWeight: 'bold' }}>
                          Signed
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {signatures.length > 0 && (
                <div style={{ marginTop: 16, padding: 12, background: '#fff3cd', borderRadius: 4, fontSize: 13 }}>
                  <strong>💡 Note:</strong> All signers must be in the owner list above for transaction to execute successfully.
                </div>
              )}
            </div>
          ) : (
            <div style={{ padding: 20, textAlign: 'center', color: '#666' }}>
              Click &quot;Fetch Owners&quot; to load Safe contract owners
            </div>
          )}
        </section>
      )}

      {/* Signature Verification Section */}
      {signatures.length > 0 && transactionData && (
        <section style={{
          marginBottom: 40,
          padding: 20,
          background: signatureVerificationResult?.valid ? '#e8f5e9' : '#fff',
          borderRadius: 8,
          border: `2px solid ${signatureVerificationResult?.valid ? '#12FF80' : '#ddd'}`
        }}>
          <h3 style={{ marginTop: 0 }}>Signature Verification</h3>

          <p style={{ marginBottom: 16, color: '#666' }}>
            Verify signatures on-chain using Safe contract&apos;s <code>checkNSignatures</code> function.
            <br />
            This will confirm all signatures are valid before submitting the transaction.
          </p>

          <button
            onClick={verifySignaturesOnChain}
            disabled={isVerifyingSignatures || !transactionData}
            style={{
              padding: '12px 24px',
              background: isVerifyingSignatures || !transactionData ? '#ccc' : '#2196F3',
              border: 'none',
              borderRadius: 8,
              cursor: isVerifyingSignatures || !transactionData ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
              fontSize: 16,
              color: '#fff',
            }}
          >
            {isVerifyingSignatures ? 'Verifying...' : 'Verify Signatures On-Chain'}
          </button>

          {signatureVerificationResult && (
            <div style={{
              marginTop: 16,
              padding: 12,
              background: signatureVerificationResult.valid ? '#e8f5e9' : '#fee',
              border: `1px solid ${signatureVerificationResult.valid ? '#12FF80' : '#fcc'}`,
              borderRadius: 4,
              color: signatureVerificationResult.valid ? '#2e7d32' : '#c00'
            }}>
              <strong>
                {signatureVerificationResult.valid ? '✅ Verified' : '❌ Verification Failed'}
              </strong>
              {signatureVerificationResult.error && (
                <div style={{ marginTop: 8, fontSize: 13 }}>
                  {signatureVerificationResult.error}
                </div>
              )}
            </div>
          )}

          {!transactionData && (
            <div style={{ marginTop: 12, fontSize: 13, color: '#c00' }}>
              ⚠️ Transaction data missing. Cannot verify signatures.
            </div>
          )}

          <div style={{ marginTop: 16, padding: 12, background: '#e3f2fd', borderRadius: 4, fontSize: 13 }}>
            <strong>💡 How it works:</strong>
            <ul style={{ marginTop: 8, marginBottom: 0, paddingLeft: 20 }}>
              <li>Calls Safe contract&apos;s <code>checkNSignatures()</code></li>
              <li>Verifies all signatures match Safe owners</li>
              <li>Checks signature format and ordering</li>
              <li>Confirms threshold is met</li>
              <li>No gas cost (view function)</li>
            </ul>
          </div>
        </section>
      )}

      {/* Error Display */}
      {error && (
        <div
          style={{
            marginBottom: 20,
            padding: 15,
            background: '#fee',
            border: '1px solid #fcc',
            borderRadius: 8,
            color: '#c00',
          }}
        >
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Main Content */}
      <div style={{ display: 'grid', gridTemplateColumns: (showScanner || showManualInput) ? '1fr 1fr' : '1fr', gap: 40 }}>
        {/* Scanner or Manual Input (when active) */}
        {showScanner && (
          <section style={{ padding: 20, border: '1px solid #ccc', borderRadius: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ margin: 0 }}>Scan QR Code</h3>
              <button
                onClick={() => {
                  setShowScanner(false)
                  setShowManualInput(true)
                }}
                style={{
                  padding: '6px 12px',
                  background: '#f0f0f0',
                  border: '1px solid #ccc',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontSize: 12,
                }}
              >
                Switch to Manual Paste
              </button>
            </div>
            <QRCodeScanner
              onScan={handleScan}
              onError={handleScanError}
              onClose={() => setShowScanner(false)}
              title=""
              description="Upload signature QR codes from your airgapped devices"
              allowMultiple={true}
              onMultipleScan={handleMultipleScan}
            />
          </section>
        )}

        {showManualInput && (
          <section style={{ padding: 20, border: '1px solid #ccc', borderRadius: 8, maxHeight: '80vh', overflow: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ margin: 0 }}>Manual Paste</h3>
              <button
                onClick={() => {
                  setShowManualInput(false)
                  setShowScanner(true)
                }}
                style={{
                  padding: '6px 12px',
                  background: '#f0f0f0',
                  border: '1px solid #ccc',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontSize: 12,
                }}
              >
                Switch to QR Scan
              </button>
            </div>

            <p style={{ color: '#666', marginBottom: 15 }}>
              Paste signature JSON data directly (use this if QR scan fails)
            </p>

            <textarea
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder={`Paste signature JSON here, e.g.:
{
  "signature": "0x...",
  "signer": "0x...",
  "chainId": 2021,
  "safeAddress": "0x..."
}`}
              style={{
                width: '100%',
                minHeight: 200,
                maxHeight: 400,
                padding: 12,
                border: '1px solid #ccc',
                borderRadius: 4,
                fontFamily: 'monospace',
                fontSize: 12,
                resize: 'vertical',
                overflow: 'auto',
              }}
            />

            <div style={{ marginTop: 15, display: 'flex', gap: 10 }}>
              <button
                onClick={handleManualSubmit}
                disabled={!manualInput.trim()}
                style={{
                  flex: 1,
                  padding: '12px 20px',
                  background: !manualInput.trim() ? '#ccc' : '#12FF80',
                  border: 'none',
                  borderRadius: 8,
                  cursor: !manualInput.trim() ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                }}
              >
                Add Signature
              </button>
              <button
                onClick={() => setShowManualInput(false)}
                style={{
                  padding: '12px 20px',
                  background: '#f0f0f0',
                  border: '1px solid #ccc',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>

            <div style={{ marginTop: 15, padding: 12, background: '#fff3cd', borderRadius: 4, fontSize: 13 }}>
              <strong>💡 Tip:</strong> Copy the signature JSON from the signing device console/screen
            </div>
          </section>
        )}

        {/* Signature Collector */}
        <section style={{ padding: 20, border: '1px solid #ccc', borderRadius: 8, maxHeight: '80vh', overflow: 'auto' }}>
          <SignatureCollector
            signatures={signatures}
            threshold={threshold}
            txHash={txHash}
            onRemove={removeSignature}
            onScanMore={() => setShowScanner(true)}
            onSubmit={handleSubmit}
          />
        </section>
      </div>

      {/* Statistics */}
      <section style={{ marginTop: 40, padding: 20, background: '#f9f9f9', borderRadius: 8 }}>
        <h2>Statistics</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
          <div>
            <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>Collected</div>
            <div style={{ fontSize: 24, fontWeight: 'bold', color: '#12FF80' }}>{progress}</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>Required</div>
            <div style={{ fontSize: 24, fontWeight: 'bold' }}>{threshold}</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>Remaining</div>
            <div style={{ fontSize: 24, fontWeight: 'bold', color: remaining > 0 ? '#ff9800' : '#12FF80' }}>
              {remaining}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>Status</div>
            <div style={{ fontSize: 24, fontWeight: 'bold', color: isComplete ? '#12FF80' : '#999' }}>
              {isComplete ? '✅ Ready' : '⏳ Pending'}
            </div>
          </div>
        </div>
      </section>

      {/* Debug Info */}
      {signatures.length > 0 && (
        <section style={{ marginTop: 40, padding: 20, background: '#f9f9f9', borderRadius: 8 }}>
          <h2>Debug Information</h2>

          <div style={{ marginBottom: 20 }}>
            <strong>Transaction Hash:</strong>
            <pre
              style={{
                background: '#fff',
                padding: 10,
                borderRadius: 4,
                fontSize: 12,
                overflow: 'auto',
              }}
            >
              {txHash}
            </pre>
          </div>

          <div style={{ marginBottom: 20 }}>
            <strong>Formatted Signatures (for Safe contract):</strong>
            <pre
              style={{
                background: '#fff',
                padding: 10,
                borderRadius: 4,
                fontSize: 12,
                overflow: 'auto',
              }}
            >
              {getFormattedSignatures()}
            </pre>
          </div>

          <div>
            <strong>Verification Status:</strong>
            <div
              style={{
                marginTop: 8,
                padding: 12,
                background: verifyAllSignatures() ? '#e8f5e9' : '#fee',
                border: `1px solid ${verifyAllSignatures() ? '#c8e6c9' : '#fcc'}`,
                borderRadius: 4,
              }}
            >
              {verifyAllSignatures() ? '✅ All signatures valid' : '❌ Signature verification failed'}
            </div>
          </div>
        </section>
      )}

      {/* Test Instructions */}
      <section style={{ marginTop: 40, padding: 20, background: '#f9f9f9', borderRadius: 8 }}>
        <h2>How to Test</h2>
        <ol>
          <li>
            <strong>Set threshold:</strong> Choose how many signatures are required (e.g., 2 for 2-of-3
            multisig)
          </li>
          <li>
            <strong>Create mock signatures:</strong> For testing, you can create mock signature QR codes with
            this format:
            <pre
              style={{
                marginTop: 8,
                background: '#fff',
                padding: 10,
                borderRadius: 4,
                fontSize: 12,
              }}
            >
              {`{
  "version": "1.0.0",
  "signature": "0x...",
  "txHash": "0x...",
  "signer": "0x...",
  "metadata": {
    "signedAt": ${Date.now()}
  }
}`}
            </pre>
          </li>
          <li>
            <strong>Scan signatures:</strong> Click &quot;Scan More Signatures&quot; and upload each signature
            QR code
          </li>
          <li>
            <strong>Verify:</strong> Once threshold is met, click &quot;Submit Transaction&quot; to verify
          </li>
        </ol>

        <div style={{ marginTop: 20, padding: 12, background: '#fff3cd', borderRadius: 4 }}>
          <strong>Note:</strong> In production, signatures would come from real hardware wallets (Keystone,
          Ledger, etc.) signing the actual transaction hash.
        </div>
      </section>

      {/* Test Results */}
      <section style={{ marginTop: 40, padding: 20, background: '#f9f9f9', borderRadius: 8 }}>
        <h2>Test Results:</h2>
        <ul>
          <li>✅ Page loads without errors</li>
          <li>{signatures.length > 0 ? '✅' : '⏳'} Signature Scanning: {signatures.length > 0 ? 'Working' : 'Pending test'}</li>
          <li>{signatures.length > 1 ? '✅' : '⏳'} Multi-signature Collection: {signatures.length > 1 ? 'Working' : 'Pending test'}</li>
          <li>{isComplete ? '✅' : '⏳'} Threshold Detection: {isComplete ? 'Working' : 'Pending test'}</li>
          <li>{signatures.length > 0 && verifyAllSignatures() ? '✅' : '⏳'} Signature Verification: {signatures.length > 0 && verifyAllSignatures() ? 'Working' : 'Pending test'}</li>
        </ul>
      </section>
    </div>
  )
}

export default AirgappedCollectorPage

