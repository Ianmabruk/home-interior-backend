import { describe, expect, it } from '@jest/globals'
import {
  getCloudinaryErrorCodes,
  getCloudinaryErrorMessage,
  isRetryableCloudinaryError,
} from '../src/services/cloudinaryImageService.js'

describe('Cloudinary network error handling', () => {
  it('recognizes transient network errors nested in AggregateError', () => {
    const error = new AggregateError([
      Object.assign(new Error('connect timed out'), { code: 'ETIMEDOUT' }),
      Object.assign(new Error('network unreachable'), { code: 'ENETUNREACH' }),
    ])

    expect(isRetryableCloudinaryError(error)).toBe(true)
    expect([...getCloudinaryErrorCodes(error)]).toEqual(['ETIMEDOUT', 'ENETUNREACH'])
    expect(getCloudinaryErrorMessage(error)).toContain('ETIMEDOUT')
  })

  it('recognizes retryable errors nested through cause', () => {
    const error = new Error('upload failed', {
      cause: Object.assign(new Error('connection reset'), { code: 'ECONNRESET' }),
    })

    expect(isRetryableCloudinaryError(error)).toBe(true)
  })

  it('does not classify ordinary Cloudinary validation errors as transient', () => {
    expect(isRetryableCloudinaryError(Object.assign(new Error('Invalid image'), { http_code: 400 }))).toBe(false)
  })
})
