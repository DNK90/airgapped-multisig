/**
 * Airgapped Transaction Builder Page
 *
 * Full workflow: Build Transaction → Generate QR → Sign
 */

'use client'

import React, { useState } from 'react'
import { TransactionBuilder } from '@/features/airgapped-signing/components/TransactionBuilder'
import { QRCodeDisplay } from '@/features/airgapped-signing/components/QRCodeDisplay'
import { useQRCodeGeneration } from '@/features/airgapped-signing/hooks/useQRCodeGeneration'
import { SafeNonceService } from '@/features/airgapped-signing/services/safeNonceService'
import type { EncodedTransactionData } from '@/features/airgapped-signing/services/transactionBuilderService'
import type { SafeTxData } from '@/features/airgapped-signing/types/eip712'
import { ethers } from 'ethers'

const AirgappedTransactionBuilder: React.FC = () => {
  const [step, setStep] = useState<'build' | 'review' | 'qr'>('build')
  const [txData, setTxData] = useState<EncodedTransactionData | null>(null)

  // Safe configuration (in real app, get from context/hooks)
  const [chainId, setChainId] = useState('2021') // Ronin Saigon
  const [safeAddress, setSafeAddress] = useState('')
  const [nonce, setNonce] = useState('0')
  const [isFetchingNonce, setIsFetchingNonce] = useState(false)

  const { qrPayload, isGenerating, error: qrError, generateQR, reset } = useQRCodeGeneration()

  /**
   * Fetch current nonce from Safe Transaction Service
   */
  const handleFetchNonce = async () => {
    if (!safeAddress) {
      alert('Please enter Safe address first')
      return
    }

    setIsFetchingNonce(true)
    try {
      const currentNonce = await SafeNonceService.getCurrentNonce(safeAddress, parseInt(chainId))
      setNonce(currentNonce.toString())
      alert(`Current nonce: ${currentNonce}`)
    } catch (error) {
      console.error('Failed to fetch nonce:', error)
      alert(`Failed to fetch nonce: ${(error as Error).message}`)
    } finally {
      setIsFetchingNonce(false)
    }
  }

  /**
   * Handle transaction created from builder
   */
  const handleTransactionCreated = (data: EncodedTransactionData) => {
    setTxData(data)
    setStep('review')
  }

  /**
   * Handle Safe config changes from builder
   */
  const handleSafeConfigChange = (config: { safeAddress: string; chainId: string; nonce: string }) => {
    setSafeAddress(config.safeAddress)
    setChainId(config.chainId)
    setNonce(config.nonce)
  }

  /**
   * Generate QR code for the transaction
   */
  const handleGenerateQR = async () => {
    if (!txData || !safeAddress) {
      alert('Please enter Safe address')
      return
    }

    // Create full Safe transaction
    const safeTx: SafeTxData = {
      to: txData.to,
      value: txData.value,
      data: txData.data,
      operation: txData.operation,
      safeTxGas: '0',
      baseGas: '0',
      gasPrice: '0',
      gasToken: ethers.ZeroAddress,
      refundReceiver: ethers.ZeroAddress,
      nonce: parseInt(nonce),
    }

    await generateQR(safeTx, parseInt(chainId), safeAddress)
    setStep('qr')
  }

  /**
   * Start over
   */
  const handleReset = () => {
    setStep('build')
    setTxData(null)
    reset()
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>Airgapped Transaction Builder</h1>
      <p>Create and sign Safe transactions without exposing your private keys online</p>

      {/* Progress Indicator */}
      <div style={{ marginBottom: '30px', display: 'flex', gap: '10px', alignItems: 'center' }}>
        <div
          style={{
            padding: '10px 20px',
            background: step === 'build' ? '#12FF80' : '#f0f0f0',
            borderRadius: '8px',
            fontWeight: 'bold',
          }}
        >
          1. Build Transaction
        </div>
        <div style={{ width: '30px', height: '2px', background: '#ccc' }} />
        <div
          style={{
            padding: '10px 20px',
            background: step === 'review' ? '#12FF80' : '#f0f0f0',
            borderRadius: '8px',
            fontWeight: 'bold',
          }}
        >
          2. Review & Configure
        </div>
        <div style={{ width: '30px', height: '2px', background: '#ccc' }} />
        <div
          style={{
            padding: '10px 20px',
            background: step === 'qr' ? '#12FF80' : '#f0f0f0',
            borderRadius: '8px',
            fontWeight: 'bold',
          }}
        >
          3. Generate QR
        </div>
      </div>

      {/* Step 1: Build Transaction */}
      {step === 'build' && (
        <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e0e0e0' }}>
          <TransactionBuilder
            onTransactionCreated={handleTransactionCreated}
            safeAddress={safeAddress}
            chainId={chainId}
            nonce={nonce}
            onSafeConfigChange={handleSafeConfigChange}
          />
        </div>
      )}

      {/* Step 2: Review Transaction */}
      {step === 'review' && txData && (
        <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e0e0e0' }}>
          <h2>Review Transaction</h2>

          {/* Transaction Details */}
          <div
            style={{
              background: '#f5f5f5',
              padding: '20px',
              borderRadius: '8px',
              marginBottom: '20px',
              fontFamily: 'monospace',
              fontSize: '14px',
            }}
          >
            <div style={{ marginBottom: '10px' }}>
              <strong>To:</strong> {txData.to}
            </div>
            <div style={{ marginBottom: '10px' }}>
              <strong>Value:</strong> {ethers.formatEther(txData.value)} ETH
            </div>
            <div style={{ marginBottom: '10px' }}>
              <strong>Data:</strong> {txData.data.slice(0, 66)}
              {txData.data.length > 66 && '...'}
            </div>
            <div style={{ marginBottom: '10px' }}>
              <strong>Operation:</strong> {txData.operation === 0 ? 'Call' : 'DelegateCall'}
            </div>
          </div>

          {/* Safe Configuration */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Chain ID
              </label>
              <input
                type="text"
                value={chainId}
                onChange={(e) => setChainId(e.target.value)}
                placeholder="1 (Mainnet), 11155111 (Sepolia), 2021 (Ronin Saigon)"
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '4px',
                  border: '1px solid #ccc',
                }}
              />
              <small style={{ color: '#666' }}>Example: 1 = Ethereum Mainnet, 2021 = Ronin Saigon</small>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Safe Address
              </label>
              <input
                type="text"
                value={safeAddress}
                onChange={(e) => setSafeAddress(e.target.value)}
                placeholder="0x..."
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '4px',
                  border: '1px solid #ccc',
                  fontFamily: 'monospace',
                }}
              />
              <small style={{ color: '#666' }}>Your Safe wallet address</small>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Nonce
              </label>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <input
                    type="text"
                    value={nonce}
                    onChange={(e) => setNonce(e.target.value)}
                    placeholder="0"
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '4px',
                      border: '1px solid #ccc',
                    }}
                  />
                  <small style={{ color: '#666' }}>Transaction nonce</small>
                </div>
                <button
                  onClick={handleFetchNonce}
                  disabled={!safeAddress || isFetchingNonce}
                  style={{
                    padding: '10px 16px',
                    background: safeAddress && !isFetchingNonce ? '#12FF80' : '#ccc',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: safeAddress && !isFetchingNonce ? 'pointer' : 'not-allowed',
                    fontWeight: 'bold',
                    fontSize: '14px',
                    whiteSpace: 'nowrap',
                  }}
                  title="Fetch current nonce from Safe Transaction Service"
                >
                  {isFetchingNonce ? '...' : 'Get Current'}
                </button>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => setStep('build')}
              style={{
                padding: '12px 24px',
                background: '#f0f0f0',
                border: '1px solid #ccc',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              ← Back
            </button>
            <button
              onClick={handleGenerateQR}
              disabled={!safeAddress || isGenerating}
              style={{
                padding: '12px 24px',
                background: safeAddress ? '#12FF80' : '#ccc',
                border: 'none',
                borderRadius: '8px',
                cursor: safeAddress ? 'pointer' : 'not-allowed',
                fontWeight: 'bold',
                fontSize: '16px',
              }}
            >
              {isGenerating ? 'Generating...' : 'Generate QR Code →'}
            </button>
          </div>

          {qrError && (
            <div
              style={{
                marginTop: '20px',
                padding: '15px',
                background: '#fee',
                border: '1px solid #fcc',
                borderRadius: '8px',
                color: '#c00',
              }}
            >
              <strong>Error:</strong> {qrError}
            </div>
          )}
        </div>
      )}

      {/* Step 3: QR Code Display */}
      {step === 'qr' && qrPayload && (
        <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e0e0e0' }}>
          <QRCodeDisplay payload={qrPayload} size={400} />

          <div style={{ marginTop: '30px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button
              onClick={handleReset}
              style={{
                padding: '12px 24px',
                background: '#f0f0f0',
                border: '1px solid #ccc',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              Create New Transaction
            </button>
          </div>
        </div>
      )}

      {/* Help Section */}
      <div
        style={{
          marginTop: '40px',
          padding: '20px',
          background: '#f9f9f9',
          borderRadius: '12px',
          border: '1px solid #e0e0e0',
        }}
      >
        <h3>How to Use</h3>
        <ol>
          <li>
            <strong>Build Transaction:</strong> Create a simple transfer or contract interaction
          </li>
          <li>
            <strong>Configure Safe:</strong> Enter your Safe address, chain ID, and nonce
          </li>
          <li>
            <strong>Generate QR:</strong> Get a QR code to scan with your airgapped device
          </li>
          <li>
            <strong>Sign Offline:</strong> Use your hardware wallet to sign the transaction
          </li>
          <li>
            <strong>Submit:</strong> Return the signature and submit to the network
          </li>
        </ol>
      </div>
    </div>
  )
}

export default AirgappedTransactionBuilder

