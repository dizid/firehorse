import { describe, it, expect, vi } from 'vitest'
import { withRetry } from '../with-retry'

describe('withRetry', () => {
  it('returns the result after a passing failure', async () => {
    const task = vi.fn().mockRejectedValueOnce(new Error('fetch failed')).mockResolvedValue('ok')
    await expect(withRetry(task, 3, 0)).resolves.toBe('ok')
    expect(task).toHaveBeenCalledTimes(2)
  })

  it('throws after the last attempt', async () => {
    const task = vi.fn().mockRejectedValue(new Error('down'))
    await expect(withRetry(task, 3, 0)).rejects.toThrow('down')
    expect(task).toHaveBeenCalledTimes(3)
  })
})
