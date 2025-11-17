export async function instantiateBase64Wasm(base64: string, imports: WebAssembly.Imports = {}) {
  // Support both browser (atob) and Node (Buffer)
  const toBytes = (): Uint8Array => {
    if (typeof atob === 'function') {
      return Uint8Array.from(atob(base64), c => c.charCodeAt(0))
    }
    // @ts-ignore
    return Uint8Array.from(Buffer.from(base64, 'base64'))
  }
  const bytes = toBytes()
  const { instance } = await WebAssembly.instantiate(bytes, imports)
  return instance
}

// minimal wasm (wasm32) that exports a function f() -> 42
export const WASM_42_BASE64 =
  // (module (func (export "f") (result i32) i32.const 42))
  'AGFzbQEAAAABBQFgAAF/AwIBAAcFAQFmAAAKBgEEAEEqCw=='
