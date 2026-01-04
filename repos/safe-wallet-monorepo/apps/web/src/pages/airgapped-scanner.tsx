/**
 * Airgapped Transaction Signing Page
 *
 * URL: /airgapped-scanner
 *
 * Scan transaction QR → Connect wallet → Sign → Generate signature QR
 */

import type { NextPage } from 'next'
import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import QRCode from 'qrcode'
import { QRCodeScanner } from '@/features/airgapped-signing/components/QRCodeScanner'
import { EIP712Service } from '@/features/airgapped-signing/services/eip712Service'
import type { SafeTxData } from '@/features/airgapped-signing/types/eip712'
import type { QRTransactionPayload, QRSignaturePayload } from '@/features/airgapped-signing/types/qrData'

// Extend window for Ronin Wallet
declare global {
  interface Window {
    ronin?: {
      provider?: any
    }
  }
}

const AirgappedScannerPage: NextPage = () => {
  const [scannedData, setScannedData] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [parsedTx, setParsedTx] = useState<QRTransactionPayload | null>(null)

  // Signing state
  const [walletConnected, setWalletConnected] = useState(false)
  const [walletAddress, setWalletAddress] = useState('')
  const [isSigning, setIsSigning] = useState(false)
  const [signedQR, setSignedQR] = useState<string>('')
  const [signature, setSignature] = useState<string>('')

  // Listen for account changes in wallet
  useEffect(() => {
    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length > 0) {
        console.log('Account changed to:', accounts[0])
        setWalletAddress(accounts[0])
        // Clear signature when account changes
        setSignature('')
        setSignedQR('')
      } else {
        // User disconnected wallet
        setWalletConnected(false)
        setWalletAddress('')
        setSignature('')
        setSignedQR('')
      }
    }

    // Add listener for Ronin Wallet
    if (window.ronin?.provider) {
      ;(window.ronin.provider as any).on?.('accountsChanged', handleAccountsChanged)
    }
    // Add listener for MetaMask/other wallets
    else if (window.ethereum) {
      ;(window.ethereum as any).on?.('accountsChanged', handleAccountsChanged)
    }

    // Cleanup listeners
    return () => {
      if (window.ronin?.provider) {
        ;(window.ronin.provider as any).removeListener?.('accountsChanged', handleAccountsChanged)
      }
      if (window.ethereum) {
        ;(window.ethereum as any).removeListener?.('accountsChanged', handleAccountsChanged)
      }
    }
  }, [walletConnected])

  const handleScan = (data: string) => {
    console.log('Scanned data:', data)
    setScannedData(data)
    setError('')
    setSignedQR('')
    setSignature('')

    // Try to parse as transaction QR
    try {
      const parsed = JSON.parse(data)
      console.log('Parsed JSON:', parsed)

      // Support both formats:
      // Format 1: { chainId, safeAddress, transaction: SafeTxData }
      // Format 2: { network, safe, transaction: SafeEIP712Data }

      let txPayload: QRTransactionPayload | null = null

      if (parsed.transaction && parsed.chainId && parsed.safeAddress) {
        // Format 1: Direct SafeTxData
        txPayload = parsed as QRTransactionPayload
        console.log('✅ Valid transaction QR detected (Format 1: Direct)')
      } else if (parsed.transaction && parsed.network && parsed.safe) {
        // Format 2: EIP712 format from builder
        console.log('✅ Valid transaction QR detected (Format 2: EIP712)')

        // Extract SafeTxData from EIP712 message
        const eip712Tx = parsed.transaction
        if (eip712Tx.message) {
          txPayload = {
            chainId: parsed.network,
            safeAddress: parsed.safe,
            transaction: {
              to: eip712Tx.message.to,
              value: eip712Tx.message.value,
              data: eip712Tx.message.data,
              operation: eip712Tx.message.operation,
              safeTxGas: eip712Tx.message.safeTxGas,
              baseGas: eip712Tx.message.baseGas,
              gasPrice: eip712Tx.message.gasPrice,
              gasToken: eip712Tx.message.gasToken,
              refundReceiver: eip712Tx.message.refundReceiver,
              nonce: eip712Tx.message.nonce,
            },
          }
        }
      }

      if (txPayload) {
        setParsedTx(txPayload)
        console.log('Transaction payload:', txPayload)
      } else {
        setParsedTx(null)
        console.log('Not a recognized transaction format')
      }
    } catch (e) {
      console.log('Not JSON data, raw string:', data)
      setParsedTx(null)
    }
  }

  const handleError = (err: Error) => {
    console.error('Scan error:', err)
    setError(err.message)
  }

  const handleConnectWallet = async () => {
    try {
      // Check for Ronin Wallet first
      if (window.ronin?.provider) {
        const accounts = await window.ronin.provider.request({
          method: 'eth_requestAccounts',
        })
        setWalletAddress(accounts[0])
        setWalletConnected(true)
        console.log('Connected to Ronin Wallet:', accounts[0])
      } else if (window.ethereum) {
        // Fallback to MetaMask or other wallets
        const provider = new ethers.BrowserProvider(window.ethereum as any)
        const accounts = await provider.send('eth_requestAccounts', [])
        setWalletAddress(accounts[0])
        setWalletConnected(true)
        console.log('Connected to wallet:', accounts[0])
      } else {
        alert('No wallet found! Please install Ronin Wallet or MetaMask.')
      }
    } catch (err) {
      console.error('Wallet connection error:', err)
      setError(`Failed to connect wallet: ${(err as Error).message}`)
    }
  }

  const handleSign = async () => {
    if (!parsedTx) {
      alert('No transaction to sign!')
      return
    }

    if (!walletConnected || !walletAddress) {
      alert('Please connect wallet first!')
      return
    }

    setIsSigning(true)
    setError('')

    try {
      // Get provider and signer
      let provider: ethers.BrowserProvider

      if (window.ronin?.provider) {
        provider = new ethers.BrowserProvider(window.ronin.provider as any)
      } else if (window.ethereum) {
        provider = new ethers.BrowserProvider(window.ethereum as any)
      } else {
        throw new Error('No wallet provider found')
      }

      const signer = await provider.getSigner()
      const signerAddress = await signer.getAddress()
      console.log('Signing with address:', signerAddress)

      // Calculate Safe transaction hash
      const safeTxHash = EIP712Service.calculateSafeTxHash(
        parsedTx.chainId,
        parsedTx.safeAddress,
        parsedTx.transaction as SafeTxData
      )
      console.log('Safe tx hash:', safeTxHash)

      // Sign the hash with wallet
      const sig = await signer.signMessage(ethers.getBytes(safeTxHash))
      console.log('Signature:', sig)
      setSignature(sig)

      // Create signature payload with full transaction data
      const signaturePayload: QRSignaturePayload = {
        signature: sig,
        signer: signerAddress,
        chainId: parsedTx.chainId,
        safeAddress: parsedTx.safeAddress,
        // CRITICAL: Include full transaction data for collector to use
        transaction: {
          to: parsedTx.transaction.to,
          value: parsedTx.transaction.value,
          data: parsedTx.transaction.data,
          operation: parsedTx.transaction.operation,
          safeTxGas: parsedTx.transaction.safeTxGas || '0',
          baseGas: parsedTx.transaction.baseGas || '0',
          gasPrice: parsedTx.transaction.gasPrice || '0',
          gasToken: parsedTx.transaction.gasToken || '0x0000000000000000000000000000000000000000',
          refundReceiver: parsedTx.transaction.refundReceiver || '0x0000000000000000000000000000000000000000',
          nonce: parsedTx.transaction.nonce,
        },
      }

      const payloadJSON = JSON.stringify(signaturePayload)
      console.log('Signature payload:', signaturePayload)
      console.log('Payload size:', payloadJSON.length, 'characters')
      console.log('Signer address:', signerAddress)

      // Generate signature QR code
      const qrDataUrl = await QRCode.toDataURL(payloadJSON, {
        width: 400,
        margin: 4,
        errorCorrectionLevel: 'M',
      })

      setSignedQR(qrDataUrl)
      console.log('✅ Signature QR generated successfully')
      console.log('📋 Copy this JSON if QR scan fails:', payloadJSON)

    } catch (err) {
      console.error('Signing error:', err)
      setError(`Failed to sign: ${(err as Error).message}`)
    } finally {
      setIsSigning(false)
    }
  }

  const handleReset = () => {
    setScannedData('')
    setError('')
    setParsedTx(null)
    setSignedQR('')
    setSignature('')
  }

  return (
    <div style={{ padding: 20, maxWidth: 1400, margin: '0 auto' }}>
      <h1>Airgapped Transaction Signing</h1>
      <p>Scan transaction QR → Connect wallet → Sign → Generate signature QR</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, marginTop: 40 }}>
        {/* Step 1: Scanner */}
        <section style={{
          padding: 20,
          border: '2px solid #ccc',
          borderRadius: 8,
          maxHeight: '80vh',
          overflow: 'auto'
        }}>
          <h2 style={{ margin: '0 0 20px 0' }}>Step 1: Scan Transaction QR</h2>
          <QRCodeScanner
            onScan={handleScan}
            onError={handleError}
            title="Upload Transaction QR"
            description="Upload the transaction QR code image"
          />

          {parsedTx && (
            <div style={{ marginTop: 20, padding: 15, background: '#e8f5e9', borderRadius: 8 }}>
              <strong>✅ Transaction Detected</strong>
              <div style={{ fontSize: 12, marginTop: 10, fontFamily: 'monospace' }}>
                <div style={{ marginBottom: 5 }}>
                  <strong>Chain ID:</strong> {parsedTx.chainId}
                </div>
                <div style={{ marginBottom: 5 }}>
                  <strong>Safe:</strong>
                  <div style={{ wordBreak: 'break-all' }}>{parsedTx.safeAddress}</div>
                </div>
                <div style={{ marginBottom: 5 }}>
                  <strong>To:</strong>
                  <div style={{ wordBreak: 'break-all' }}>{parsedTx.transaction.to}</div>
                </div>
                <div style={{ marginBottom: 5 }}>
                  <strong>Value:</strong> {ethers.formatEther(parsedTx.transaction.value)} ETH
                </div>
                <div style={{ marginBottom: 5 }}>
                  <strong>Nonce:</strong> {parsedTx.transaction.nonce}
                </div>
                {parsedTx.transaction.data !== '0x' && (
                  <div style={{ marginBottom: 5 }}>
                    <strong>Data:</strong>
                    <div
                      style={{
                        wordBreak: 'break-all',
                        maxHeight: '60px',
                        overflow: 'auto',
                        background: '#fff',
                        padding: '5px',
                        borderRadius: '4px',
                      }}
                    >
                      {parsedTx.transaction.data.slice(0, 100)}
                      {parsedTx.transaction.data.length > 100 && '...'}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Step 2: Sign */}
        <section style={{
          padding: 20,
          border: '2px solid #ccc',
          borderRadius: 8,
          maxHeight: '80vh',
          overflow: 'auto'
        }}>
          <h2 style={{ margin: '0 0 20px 0' }}>Step 2: Sign Transaction</h2>

          {!parsedTx ? (
            <div style={{ padding: 20, textAlign: 'center', color: '#666' }}>
              ← Scan a transaction QR first
            </div>
          ) : (
            <div>
              {/* Transaction Details for Review */}
              <div style={{ marginBottom: 15, padding: 15, background: '#f0f8ff', borderRadius: 8 }}>
                <strong>📋 Review Transaction:</strong>
                <div style={{ fontSize: 13, marginTop: 10 }}>
                  <div style={{ marginBottom: 8 }}>
                    <strong>Action:</strong> Transfer{' '}
                    {ethers.formatEther(parsedTx.transaction.value)} ETH
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    <strong>To:</strong>
                    <div style={{ fontFamily: 'monospace', fontSize: 11, wordBreak: 'break-all' }}>
                      {parsedTx.transaction.to}
                    </div>
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    <strong>From Safe:</strong>
                    <div style={{ fontFamily: 'monospace', fontSize: 11, wordBreak: 'break-all' }}>
                      {parsedTx.safeAddress}
                    </div>
                  </div>
                  <div>
                    <strong>Network:</strong> {parsedTx.chainId === 2021 ? 'Ronin Saigon' : `Chain ${parsedTx.chainId}`}
                  </div>
                </div>
              </div>

              {/* Wallet Connection */}
              {!walletConnected ? (
                <div style={{ marginBottom: 15 }}>
                  <button
                    onClick={handleConnectWallet}
                    style={{
                      width: '100%',
                      padding: '12px 20px',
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
                  <div style={{ fontSize: 12, color: '#666', marginTop: 10, textAlign: 'center' }}>
                    Connect Ronin Wallet or MetaMask to sign
                  </div>
                </div>
              ) : (
                <div style={{ marginBottom: 15, padding: 15, background: '#e8f5e9', borderRadius: 8 }}>
                  <strong>✅ Wallet Connected</strong>
                  <div style={{ fontSize: 11, marginTop: 5, fontFamily: 'monospace' }}>
                    {walletAddress.slice(0, 10)}...{walletAddress.slice(-8)}
                  </div>
                  <div style={{ fontSize: 11, marginTop: 8, color: '#666' }}>
                    💡 Change account in wallet to switch signer
                  </div>
                </div>
              )}

              {/* Sign Button */}
              <button
                onClick={handleSign}
                disabled={isSigning || !walletConnected}
                style={{
                  width: '100%',
                  padding: '12px 20px',
                  background: isSigning || !walletConnected ? '#ccc' : '#12FF80',
                  border: 'none',
                  borderRadius: 8,
                  cursor: isSigning || !walletConnected ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  fontSize: 16,
                }}
              >
                {isSigning ? 'Signing...' : 'Sign Transaction'}
              </button>

              {signature && (
                <div style={{ marginTop: 15, padding: 15, background: '#e8f5e9', borderRadius: 8 }}>
                  <strong>✅ Signed!</strong>
                  <div style={{ fontSize: 11, marginTop: 10, fontFamily: 'monospace', wordBreak: 'break-all' }}>
                    {signature.slice(0, 20)}...{signature.slice(-20)}
                  </div>
                </div>
              )}

              {error && (
                <div style={{ marginTop: 15, padding: 15, background: '#ffebee', borderRadius: 8, color: '#c62828' }}>
                  <strong>Error:</strong> {error}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Step 3: Signature QR */}
        <section style={{
          padding: 20,
          border: '2px solid #ccc',
          borderRadius: 8,
          maxHeight: '80vh',
          overflow: 'auto',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <h2 style={{ margin: '0 0 20px 0' }}>Step 3: Signature QR Code</h2>

          {!signedQR ? (
            <div style={{ padding: 20, textAlign: 'center', color: '#666', flex: 1 }}>
              ← Sign transaction first
            </div>
          ) : (
            <div style={{ textAlign: 'center', overflow: 'auto' }}>
              <div style={{ padding: 15, background: '#fff', borderRadius: 8, display: 'inline-block' }}>
                <img src={signedQR} alt="Signature QR" style={{ width: 300, height: 300 }} />
              </div>

              <div style={{ marginTop: 15 }}>
                <button
                  onClick={() => {
                    const link = document.createElement('a')
                    link.download = `signature-${Date.now()}.png`
                    link.href = signedQR
                    link.click()
                  }}
                  style={{
                    padding: '10px 20px',
                    background: '#12FF80',
                    border: 'none',
                    borderRadius: 8,
                    cursor: 'pointer',
                    fontWeight: 'bold',
                  }}
                >
                  Download Signature QR
                </button>
              </div>

              {/* JSON Data Display with Copy Button */}
              {parsedTx && signature && walletAddress && (
                <div style={{ marginTop: 20, textAlign: 'left' }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 10,
                    position: 'sticky',
                    top: 0,
                    background: 'white',
                    zIndex: 1,
                    paddingBottom: 10
                  }}>
                    <strong style={{ fontSize: 14 }}>📋 Signature JSON Data:</strong>
                    <button
                      onClick={() => {
                        const signaturePayload = {
                          signature: signature,
                          signer: walletAddress,
                          chainId: parsedTx.chainId,
                          safeAddress: parsedTx.safeAddress,
                        }
                        navigator.clipboard.writeText(JSON.stringify(signaturePayload, null, 2))
                        alert('✅ JSON copied to clipboard!')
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
                      📋 Copy JSON
                    </button>
                  </div>
                  <pre
                    style={{
                      background: '#f5f5f5',
                      padding: 12,
                      borderRadius: 4,
                      fontSize: 11,
                      fontFamily: 'monospace',
                      overflow: 'auto',
                      maxHeight: 150,
                      textAlign: 'left',
                      margin: 0,
                    }}
                  >
                    {JSON.stringify(
                      {
                        signature: signature,
                        signer: walletAddress,
                        chainId: parsedTx.chainId,
                        safeAddress: parsedTx.safeAddress,
                      },
                      null,
                      2
                    )}
                  </pre>
                  <div style={{ fontSize: 11, color: '#666', marginTop: 8 }}>
                    💡 Use &quot;Copy JSON&quot; if QR scan fails in collector
                  </div>
                </div>
              )}

              <div style={{ marginTop: 15, fontSize: 12, color: '#666' }}>
                Scan this QR on the online device to collect signature
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Reset button */}
      {(scannedData || signedQR) && (
        <div style={{ textAlign: 'center', marginTop: 30 }}>
          <button
            onClick={handleReset}
            style={{
              padding: '12px 30px',
              background: '#e0e0e0',
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Reset & Start Over
          </button>
        </div>
      )}

      {/* Debug info */}
      {scannedData && (
        <details style={{ marginTop: 40, padding: 20, background: '#f5f5f5', borderRadius: 8 }}>
          <summary style={{ cursor: 'pointer', fontWeight: 'bold' }}>
            🔍 Debug Info (Click to expand)
          </summary>
          <pre style={{ marginTop: 15, fontSize: 11, overflow: 'auto' }}>
            {scannedData}
          </pre>
        </details>
      )}
    </div>
  )
}

export default AirgappedScannerPage

