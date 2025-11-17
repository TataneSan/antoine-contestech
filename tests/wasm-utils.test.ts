import { describe, it, expect } from 'vitest'
import { instantiateBase64Wasm, WASM_42_BASE64 } from '../src/lib/wasm-utils'

describe('wasm-utils', () => {
  it('instantiates base64 wasm and exports f()', async () => {
    const inst: any = await instantiateBase64Wasm(WASM_42_BASE64)
    expect(typeof inst.exports.f).toBe('function')
  })
})
