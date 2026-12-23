// Prototype file store: files live in memory for the session; files <= 1 MB are also kept in localStorage.
const mem = new Map()
const k = (id) => `pv_file_${id}`
export const ALLOWED_EXT = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png']
export const MAX_BYTES = 10 * 1024 * 1024
export const extOf = (name) => (name.split('.').pop() || '').toLowerCase()

export function validateFile(file) {
  if (!ALLOWED_EXT.includes(extOf(file.name))) return `${file.name}: unsupported type. Use PDF, DOC, DOCX, JPG or PNG.`
  if (file.size > MAX_BYTES) return `${file.name}: larger than 10 MB.`
  if (file.size === 0) return `${file.name}: file is empty.`
  return null
}
const toDataURL = (f) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f) })

export async function saveFile(id, file) {
  mem.set(id, file)
  if (file.size <= 1_000_000) { try { localStorage.setItem(k(id), await toDataURL(file)) } catch { /* quota */ } }
}
export async function getFile(id) {
  if (mem.has(id)) return mem.get(id)
  try { const u = localStorage.getItem(k(id)); if (u) return await (await fetch(u)).blob() } catch { /* ignore */ }
  return null
}
export function removeFile(id) { mem.delete(id); try { localStorage.removeItem(k(id)) } catch { /* ignore */ } }

export async function downloadDoc(doc, property) {
  let blob = await getFile(doc.id)
  let name = doc.fileName
  if (!blob) {
    blob = new Blob([`SAMPLE DOCUMENT (prototype)\n\n${doc.name}\nCategory: ${doc.category}\nProperty: ${property?.name ?? ''}\n\nThe original file for seeded sample records is not stored in this prototype.\n`], { type: 'text/plain' })
    name = `${doc.fileName.replace(/\.[^.]+$/, '')}_sample.txt`
  }
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url)
}
