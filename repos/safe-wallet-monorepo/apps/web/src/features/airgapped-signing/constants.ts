/**
 * Constants for Airgapped Signing Feature
 */

// QR Code Configuration
export const QR_CODE_CONFIG = {
  DEFAULT_SIZE: 512,
  DEFAULT_ERROR_LEVEL: 'M' as const,
  MAX_STANDARD_QR_SIZE: 2900, // bytes
  UR_FRAGMENT_SIZE: 200, // bytes per fragment for animated QR
  MAX_FRAGMENTS: 50, // maximum frames in animated QR
}

// File Upload Configuration
export const FILE_UPLOAD_CONFIG = {
  ACCEPTED_TYPES: ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'],
  MAX_FILE_SIZE_MB: 5,
  MAX_FILE_SIZE_BYTES: 5 * 1024 * 1024,
}

// Feature Version
export const AIRGAPPED_SIGNING_VERSION = '1.0.0'

// Payload Types
export const PAYLOAD_TYPES = {
  SAFE_TRANSACTION: 'SAFE_TRANSACTION',
  SAFE_SIGNATURE: 'SAFE_SIGNATURE',
} as const

