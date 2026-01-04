/**
 * Signature Collector Component
 *
 * Displays collected signatures and manages multi-sig collection
 */

'use client'

import React from 'react'
import type { ParsedSignature } from '../../services/signatureParserService'

export interface SignatureCollectorProps {
  signatures: ParsedSignature[]
  threshold: number
  txHash: string | null
  onRemove?: (signer: string) => void
  onScanMore?: () => void
  onSubmit?: () => void
  isSubmitting?: boolean
}

export const SignatureCollector: React.FC<SignatureCollectorProps> = ({
  signatures,
  threshold,
  txHash,
  onRemove,
  onScanMore,
  onSubmit,
  isSubmitting = false,
}) => {
  const progress = signatures.length
  const isComplete = progress >= threshold
  const remaining = Math.max(0, threshold - progress)

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h2>Signature Collection</h2>

      {/* Progress Bar */}
      <div style={{ marginBottom: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontWeight: 'bold' }}>
            {progress} of {threshold} signatures collected
          </span>
          <span style={{ color: isComplete ? '#12FF80' : '#666' }}>
            {isComplete ? '✅ Ready to submit' : `${remaining} more needed`}
          </span>
        </div>

        <div
          style={{
            height: '12px',
            background: '#e0e0e0',
            borderRadius: '6px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              background: isComplete ? '#12FF80' : '#4CAF50',
              width: `${(progress / threshold) * 100}%`,
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      </div>

      {/* Transaction Hash */}
      {txHash && (
        <div
          style={{
            marginBottom: '20px',
            padding: '12px',
            background: '#f0f8ff',
            borderRadius: '8px',
            border: '1px solid #b3d9ff',
          }}
        >
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
            Transaction Hash:
          </div>
          <div style={{ fontFamily: 'monospace', fontSize: '14px', wordBreak: 'break-all' }}>
            {txHash}
          </div>
        </div>
      )}

      {/* Signatures List */}
      <div style={{ marginBottom: '20px' }}>
        <h3>Collected Signatures:</h3>

        {signatures.length === 0 ? (
          <div
            style={{
              padding: '40px',
              textAlign: 'center',
              background: '#f9f9f9',
              borderRadius: '8px',
              color: '#999',
            }}
          >
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
            <p>No signatures collected yet</p>
            <p style={{ fontSize: '14px' }}>Scan signature QR codes to begin</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {signatures.map((sig, index) => (
              <div
                key={sig.signer}
                style={{
                  padding: '16px',
                  background: '#fff',
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          width: '24px',
                          height: '24px',
                          background: '#12FF80',
                          borderRadius: '50%',
                          textAlign: 'center',
                          lineHeight: '24px',
                          fontWeight: 'bold',
                          marginRight: '8px',
                        }}
                      >
                        {index + 1}
                      </span>
                      <span style={{ fontWeight: 'bold' }}>Signer {index + 1}</span>
                    </div>

                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                      Address:
                    </div>
                    <div
                      style={{
                        fontFamily: 'monospace',
                        fontSize: '14px',
                        marginBottom: '12px',
                        wordBreak: 'break-all',
                      }}
                    >
                      {sig.signer}
                    </div>

                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                      Signature:
                    </div>
                    <div
                      style={{
                        fontFamily: 'monospace',
                        fontSize: '12px',
                        color: '#666',
                        wordBreak: 'break-all',
                      }}
                    >
                      {sig.signature.slice(0, 20)}...{sig.signature.slice(-20)}
                    </div>
                  </div>

                  {onRemove && (
                    <button
                      onClick={() => onRemove(sig.signer)}
                      style={{
                        padding: '6px 12px',
                        background: '#fee',
                        border: '1px solid #fcc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        color: '#c00',
                        fontSize: '12px',
                      }}
                      title="Remove this signature"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '12px' }}>
        {onScanMore && !isComplete && (
          <button
            onClick={onScanMore}
            style={{
              flex: 1,
              padding: '14px 24px',
              background: '#12FF80',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '16px',
            }}
          >
            Scan More Signatures ({remaining} needed)
          </button>
        )}

        {onSubmit && isComplete && (
          <button
            onClick={onSubmit}
            disabled={isSubmitting}
            style={{
              flex: 1,
              padding: '14px 24px',
              background: isSubmitting ? '#ccc' : '#12FF80',
              border: 'none',
              borderRadius: '8px',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
              fontSize: '16px',
            }}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Transaction'}
          </button>
        )}
      </div>

      {/* Help Text */}
      <div
        style={{
          marginTop: '20px',
          padding: '16px',
          background: '#f0f8ff',
          border: '1px solid #b3d9ff',
          borderRadius: '8px',
          fontSize: '14px',
        }}
      >
        <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>How it works:</div>
        <ol style={{ margin: 0, paddingLeft: '20px' }}>
          <li>Each owner signs the transaction on their airgapped device</li>
          <li>Scan each signature QR code to collect them</li>
          <li>Once {threshold} signature{threshold > 1 ? 's are' : ' is'} collected, submit to execute</li>
        </ol>
      </div>
    </div>
  )
}

