// Real SHA-256 via the browser's Web Crypto API (needs https or localhost).
export async function sha256Hex(data) {
  if (!globalThis.crypto?.subtle) throw new Error('Web Crypto is unavailable. Open the app on localhost or https.')
  const buf = typeof data === 'string' ? new TextEncoder().encode(data) : data
  const digest = await crypto.subtle.digest('SHA-256', buf)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
