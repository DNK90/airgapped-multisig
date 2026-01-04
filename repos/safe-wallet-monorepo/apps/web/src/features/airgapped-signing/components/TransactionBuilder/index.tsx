/**
 * Transaction Builder Component
 *
 * Allows users to manually create transactions:
 * - Simple ETH transfers
 * - Contract function calls with ABI
 */

'use client'

import React, { useState, useMemo } from 'react'
import { TransactionBuilderService, type EncodedTransactionData } from '../../services/transactionBuilderService'

interface TransactionBuilderProps {
  onTransactionCreated: (txData: EncodedTransactionData) => void
  safeAddress?: string
  chainId?: string
  nonce?: string
  onSafeConfigChange?: (config: { safeAddress: string; chainId: string; nonce: string }) => void
}

type BuilderMode = 'simple' | 'contract'

export const TransactionBuilder: React.FC<TransactionBuilderProps> = ({
  onTransactionCreated,
  safeAddress: initialSafeAddress = '',
  chainId: initialChainId = '1',
  nonce: initialNonce = '0',
  onSafeConfigChange
}) => {
  const [mode, setMode] = useState<BuilderMode>('simple')

  // Safe configuration
  const [safeAddress, setSafeAddress] = useState(initialSafeAddress)
  const [chainId, setChainId] = useState(initialChainId)
  const [nonce, setNonce] = useState(initialNonce)

  // Simple transfer fields
  const [recipient, setRecipient] = useState('')
  const [amount, setAmount] = useState('')

  // Contract interaction fields
  const [contractAddress, setContractAddress] = useState('')
  const [abi, setAbi] = useState('')
  const [selectedFunction, setSelectedFunction] = useState('')
  const [functionParams, setFunctionParams] = useState<Record<string, string>>({})
  const [contractValue, setContractValue] = useState('')

  const [error, setError] = useState('')

  // Notify parent of Safe config changes
  const handleSafeConfigUpdate = (field: string, value: string) => {
    const newConfig = {
      safeAddress: field === 'safeAddress' ? value : safeAddress,
      chainId: field === 'chainId' ? value : chainId,
      nonce: field === 'nonce' ? value : nonce,
    }

    if (field === 'safeAddress') setSafeAddress(value)
    if (field === 'chainId') setChainId(value)
    if (field === 'nonce') setNonce(value)

    onSafeConfigChange?.(newConfig)
  }

  /**
   * Handle simple ETH transfer
   */
  const handleSimpleTransfer = () => {
    try {
      setError('')
      const txData = TransactionBuilderService.encodeSimpleTransfer({
        recipient,
        amount,
      })
      onTransactionCreated(txData)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  /**
   * Handle contract function call
   */
  const handleContractCall = () => {
    try {
      setError('')

      // Get function inputs
      const functions = TransactionBuilderService.parseFunctions(abi)
      const selectedFunc = functions.find((f: { name: string }) => f.name === selectedFunction)
      if (!selectedFunc) {
        throw new Error('Function not found')
      }

      // Collect parameter values in correct order
      const paramValues = selectedFunc.inputs.map((input: { name: string }, idx: number) => {
        const paramKey = input.name || `param${idx}`
        return functionParams[paramKey] || ''
      })

      const txData = TransactionBuilderService.encodeContractCall({
        contractAddress,
        abi,
        functionName: selectedFunction,
        parameters: paramValues,
        value: contractValue || '0',
      })

      onTransactionCreated(txData)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  /**
   * Parse available functions from ABI
   */
  const availableFunctions = useMemo(() => {
    try {
      if (!abi) return []
      return TransactionBuilderService.parseFunctions(abi)
    } catch {
      return []
    }
  }, [abi])

  /**
   * Get selected function details
   */
  const selectedFunctionDetails = useMemo(() => {
    if (!selectedFunction) return null
    return availableFunctions.find((f: { name: string }) => f.name === selectedFunction)
  }, [selectedFunction, availableFunctions])

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h2>Transaction Builder</h2>
      <p>Create a transaction manually for airgapped signing</p>

      {/* Mode Selector */}
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <button
          onClick={() => setMode('simple')}
          style={{
            padding: '10px 20px',
            background: mode === 'simple' ? '#12FF80' : '#f0f0f0',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: mode === 'simple' ? 'bold' : 'normal',
          }}
        >
          Simple Transfer
        </button>
        <button
          onClick={() => setMode('contract')}
          style={{
            padding: '10px 20px',
            background: mode === 'contract' ? '#12FF80' : '#f0f0f0',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: mode === 'contract' ? 'bold' : 'normal',
          }}
        >
          Contract Interaction
        </button>
      </div>

      {/* Simple Transfer Mode */}
      {mode === 'simple' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Recipient Address
            </label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="0x..."
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                fontFamily: 'monospace',
              }}
            />
            <small style={{ color: '#666' }}>Enter the recipient&apos;s Ethereum address</small>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Amount (ETH)
            </label>
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.0"
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '4px',
                border: '1px solid #ccc',
              }}
            />
            <small style={{ color: '#666' }}>Amount to send in ETH (e.g., 1.5)</small>
          </div>

          <button
            onClick={handleSimpleTransfer}
            disabled={!recipient || !amount}
            style={{
              padding: '12px 24px',
              background: recipient && amount ? '#12FF80' : '#ccc',
              color: '#000',
              border: 'none',
              borderRadius: '8px',
              cursor: recipient && amount ? 'pointer' : 'not-allowed',
              fontWeight: 'bold',
              fontSize: '16px',
            }}
          >
            Create Transfer Transaction
          </button>
        </div>
      )}

      {/* Contract Interaction Mode */}
      {mode === 'contract' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Contract Address
            </label>
            <input
              type="text"
              value={contractAddress}
              onChange={(e) => setContractAddress(e.target.value)}
              placeholder="0x..."
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                fontFamily: 'monospace',
              }}
            />
            <small style={{ color: '#666' }}>Address of the contract to interact with</small>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Contract ABI
            </label>
            <textarea
              value={abi}
              onChange={(e) => setAbi(e.target.value)}
              placeholder='[{"type":"function","name":"transfer",...}]'
              rows={8}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                fontFamily: 'monospace',
                fontSize: '12px',
              }}
            />
            <small style={{ color: '#666' }}>Paste the contract ABI JSON</small>
          </div>

          {availableFunctions.length > 0 && (
            <>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                  Function
                </label>
                <select
                  value={selectedFunction}
                  onChange={(e) => {
                    setSelectedFunction(e.target.value)
                    setFunctionParams({})
                  }}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '4px',
                    border: '1px solid #ccc',
                  }}
                >
                  <option value="">Select a function</option>
                  {availableFunctions.map((fn: { name: string; stateMutability: string }) => (
                    <option key={fn.name} value={fn.name}>
                      {fn.name} ({fn.stateMutability})
                    </option>
                  ))}
                </select>
              </div>

              {selectedFunctionDetails && selectedFunctionDetails.inputs.length > 0 && (
                <div>
                  <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
                    Function Parameters
                  </label>
                  {selectedFunctionDetails.inputs.map((input: { name: string; type: string }, idx: number) => {
                    const paramKey = input.name || `param${idx}`
                    return (
                      <div key={idx} style={{ marginBottom: '10px' }}>
                        <label style={{ display: 'block', marginBottom: '5px' }}>
                          {input.name || `Parameter ${idx}`} ({input.type})
                        </label>
                        <input
                          type="text"
                          value={functionParams[paramKey] || ''}
                          onChange={(e) =>
                            setFunctionParams({
                              ...functionParams,
                              [paramKey]: e.target.value,
                            })
                          }
                          placeholder={`Enter ${input.type}`}
                          style={{
                            width: '100%',
                            padding: '8px',
                            borderRadius: '4px',
                            border: '1px solid #ccc',
                            fontFamily: 'monospace',
                          }}
                        />
                      </div>
                    )
                  })}
                </div>
              )}

              {selectedFunctionDetails && selectedFunctionDetails.stateMutability === 'payable' && (
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                    ETH Value (optional)
                  </label>
                  <input
                    type="text"
                    value={contractValue}
                    onChange={(e) => setContractValue(e.target.value)}
                    placeholder="0.0"
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '4px',
                      border: '1px solid #ccc',
                    }}
                  />
                  <small style={{ color: '#666' }}>ETH to send with the transaction</small>
                </div>
              )}
            </>
          )}

          <button
            onClick={handleContractCall}
            disabled={!contractAddress || !abi || !selectedFunction}
            style={{
              padding: '12px 24px',
              background: contractAddress && abi && selectedFunction ? '#12FF80' : '#ccc',
              color: '#000',
              border: 'none',
              borderRadius: '8px',
              cursor: contractAddress && abi && selectedFunction ? 'pointer' : 'not-allowed',
              fontWeight: 'bold',
              fontSize: '16px',
            }}
          >
            Create Contract Call Transaction
          </button>
        </div>
      )}

      {/* Error Display */}
      {error && (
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
          <strong>Error:</strong> {error}
        </div>
      )}
    </div>
  )
}

