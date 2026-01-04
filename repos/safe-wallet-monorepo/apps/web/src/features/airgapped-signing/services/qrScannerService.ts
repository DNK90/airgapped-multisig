/**
 * QR Scanner Service
 *
 * Simplified for POC - uses file upload instead of camera
 * Handles QR code scanning from image files
 */

import { BrowserQRCodeReader } from '@zxing/browser'

export class QRScannerService {
  private static readonly MAX_FILE_SIZE_MB = 5
  private static readonly VALID_IMAGE_TYPES = [
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/gif',
    'image/webp',
  ]

  /**
   * Scan QR code from uploaded image file
   * Primary method for POC - Uses multiple fallback strategies
   */
  static async scanFromFile(file: File): Promise<string> {
    console.log('Scanning QR code from file:', file.name, file.type, file.size, 'bytes')

    const codeReader = new BrowserQRCodeReader()

    try {
      // Convert file to data URL instead of blob URL (CSP safe)
      const dataUrl = await this.fileToDataUrl(file)
      console.log('Converted file to data URL for scanning')

      // Strategy 1: Try direct image decode
      try {
        const result = await codeReader.decodeFromImageUrl(dataUrl)
        const scannedText = result.getText()

        console.log('QR code scanned successfully (direct method)')
        console.log('Scanned data length:', scannedText.length, 'characters')
        console.log('Scanned data preview:', scannedText.substring(0, 100) + '...')

        return scannedText
      } catch (firstError) {
        console.warn('Direct image decode failed, trying canvas method:', firstError)
      }

      // Strategy 2: Try canvas with scaling
      try {
        const result = await this.decodeFromCanvas(dataUrl, codeReader, true)
        console.log('QR code scanned successfully via canvas (scaled)')
        return result
      } catch (canvasError) {
        console.warn('Canvas scaled decode failed, trying inverted colors:', canvasError)
      }

      // Strategy 3: Try with inverted colors (for dark mode QR codes)
      try {
        const result = await this.decodeFromInvertedCanvas(dataUrl, codeReader)
        console.log('QR code scanned successfully via inverted canvas')
        return result
      } catch (invertError) {
        console.warn('Inverted canvas decode failed, trying grayscale:', invertError)
      }

      // Strategy 4: Try with grayscale conversion
      try {
        const result = await this.decodeFromGrayscaleCanvas(dataUrl, codeReader)
        console.log('QR code scanned successfully via grayscale canvas')
        return result
      } catch (grayError) {
        console.error('All decode strategies failed')
        throw grayError
      }
    } catch (error) {
      console.error('QR scan from file failed:', error)
      console.error('Error details:', error instanceof Error ? error.message : String(error))
      throw new Error(
        'Could not read QR code from image. Please ensure the image contains a clear, valid QR code.'
      )
    }
  }

  /**
   * Decode QR from canvas (fallback method for better detection)
   */
  private static decodeFromCanvas(
    dataUrl: string,
    codeReader: BrowserQRCodeReader,
    useScaling: boolean = true
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image()

      img.onload = async () => {
        try {
          const canvas = document.createElement('canvas')
          const ctx = canvas.getContext('2d', { willReadFrequently: true })

          if (!ctx) {
            throw new Error('Could not get canvas context')
          }

          let width = img.width
          let height = img.height

          // Scale up small images if requested
          if (useScaling) {
            const minSize = 500
            const scale = Math.max(minSize / width, minSize / height, 1)
            width = width * scale
            height = height * scale
          }

          canvas.width = width
          canvas.height = height

          // Draw with sharp edges
          ctx.imageSmoothingEnabled = false
          ctx.drawImage(img, 0, 0, width, height)

          console.log(`Canvas size: ${width}x${height}`)

          const result = await codeReader.decodeFromCanvas(canvas)
          resolve(result.getText())
        } catch (error) {
          reject(error)
        }
      }

      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = dataUrl
    })
  }

  /**
   * Try decoding with inverted colors (for dark QR codes on light background)
   */
  private static decodeFromInvertedCanvas(
    dataUrl: string,
    codeReader: BrowserQRCodeReader
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image()

      img.onload = async () => {
        try {
          const canvas = document.createElement('canvas')
          const ctx = canvas.getContext('2d', { willReadFrequently: true })

          if (!ctx) {
            throw new Error('Could not get canvas context')
          }

          canvas.width = img.width
          canvas.height = img.height
          ctx.drawImage(img, 0, 0)

          // Invert colors
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
          const data = imageData.data
          for (let i = 0; i < data.length; i += 4) {
            data[i] = 255 - data[i]       // R
            data[i + 1] = 255 - data[i + 1] // G
            data[i + 2] = 255 - data[i + 2] // B
            // Alpha channel unchanged
          }
          ctx.putImageData(imageData, 0, 0)

          console.log('Trying inverted colors')
          const result = await codeReader.decodeFromCanvas(canvas)
          resolve(result.getText())
        } catch (error) {
          reject(error)
        }
      }

      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = dataUrl
    })
  }

  /**
   * Try decoding with grayscale conversion (better contrast)
   */
  private static decodeFromGrayscaleCanvas(
    dataUrl: string,
    codeReader: BrowserQRCodeReader
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image()

      img.onload = async () => {
        try {
          const canvas = document.createElement('canvas')
          const ctx = canvas.getContext('2d', { willReadFrequently: true })

          if (!ctx) {
            throw new Error('Could not get canvas context')
          }

          canvas.width = img.width
          canvas.height = img.height
          ctx.drawImage(img, 0, 0)

          // Convert to grayscale
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
          const data = imageData.data
          for (let i = 0; i < data.length; i += 4) {
            const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
            data[i] = gray     // R
            data[i + 1] = gray // G
            data[i + 2] = gray // B
          }
          ctx.putImageData(imageData, 0, 0)

          console.log('Trying grayscale conversion')
          const result = await codeReader.decodeFromCanvas(canvas)
          resolve(result.getText())
        } catch (error) {
          reject(error)
        }
      }

      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = dataUrl
    })
  }

  /**
   * Convert File to data URL (CSP safe alternative to blob URL)
   */
  private static fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = (e) => {
        const result = e.target?.result
        if (typeof result === 'string') {
          resolve(result)
        } else {
          reject(new Error('Failed to convert file to data URL'))
        }
      }

      reader.onerror = () => {
        reject(new Error('File reading failed'))
      }

      reader.readAsDataURL(file)
    })
  }

  /**
   * Scan QR code from image URL
   * Useful for testing
   */
  static async scanFromUrl(url: string): Promise<string> {
    const codeReader = new BrowserQRCodeReader()

    try {
      const result = await codeReader.decodeFromImageUrl(url)
      return result.getText()
    } catch (error) {
      console.error('QR scan from URL failed:', error)
      throw new Error('Could not read QR code from URL')
    }
  }

  /**
   * Validate if file is a supported image type
   */
  static isValidImageFile(file: File): boolean {
    return this.VALID_IMAGE_TYPES.includes(file.type)
  }

  /**
   * Validate file size
   */
  static isValidFileSize(file: File, maxSizeMB: number = this.MAX_FILE_SIZE_MB): boolean {
    const maxBytes = maxSizeMB * 1024 * 1024
    return file.size <= maxBytes
  }

  /**
   * Get human-readable file size
   */
  static formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  /**
   * Validate file before scanning
   */
  static validateFile(file: File): { valid: boolean; error?: string } {
    if (!this.isValidImageFile(file)) {
      return {
        valid: false,
        error: 'Invalid file type. Please upload PNG, JPG, GIF, or WebP image.',
      }
    }

    if (!this.isValidFileSize(file)) {
      return {
        valid: false,
        error: `File too large. Maximum size is ${this.MAX_FILE_SIZE_MB}MB.`,
      }
    }

    return { valid: true }
  }
}

