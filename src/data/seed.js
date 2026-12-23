import { generateAnalysis } from '../utils/analysisSim'
const ago = (days, hours = 0) => new Date(Date.now() - days * 864e5 - hours * 36e5).toISOString()
const hash = (n) => Array.from({ length: 64 }, (_, i) => '0123456789abcdef'[(i * 7 + n * 13 + (i % 5) * n) % 16]).join('')

export const seedProperties = [
  { id: 'p1', ownerId: 'u1', name: 'Lakeview Apartment 4B', type: 'Residential Apartment', location: 'Jayanagar, Bengaluru', owner: 'Ananya Rao', registrationNo: 'BNG-JAY-2021-04821', registrationDate: '2021-06-14', surveyNo: '112/3', lastAccessed: ago(0, 3) },
  { id: 'p2', ownerId: 'u1', name: 'Hosur Road House', type: 'Independent House', location: 'Hosur Road, Bengaluru', owner: 'Ananya Rao & Vikram Rao', registrationNo: 'BNG-HSR-2018-01177', registrationDate: '2018-02-09', surveyNo: '45/B', lastAccessed: ago(2) },
  { id: 'p3', ownerId: 'u1', name: 'Tumakuru Farmland', type: 'Agricultural Land', location: 'Kora Hobli, Tumakuru', owner: 'Ananya Rao', registrationNo: 'TMK-KOR-2015-00532', registrationDate: '2015-11-23', surveyNo: '208/2A', lastAccessed: ago(6) },
]
const d = (id, propertyId, name, category, fileName, size, type, status, days) => ({
  id, propertyId, name, category, fileName, size, type, status,
  hash: status === 'Verified' ? hash(Number(id.slice(1))) : null,
  hashBasis: status === 'Verified' ? 'simulated' : null,
  verifiedAt: status === 'Verified' ? ago(days - 1) : null,
  uploadedAt: ago(days), uploadedBy: 'Ananya Rao',
})
export const seedDocuments = [
  d('d1', 'p1', 'Sale Deed - Apartment 4B', 'Sale Deed', 'sale_deed_4b.pdf', 2411000, 'application/pdf', 'Verified', 40),
  d('d2', 'p1', 'Encumbrance Certificate 2021-24', 'Encumbrance Certificate', 'ec_2021_24.pdf', 530000, 'application/pdf', 'Verified', 33),
  d('d3', 'p1', 'Property Tax Receipt 2025', 'Property Tax Receipt', 'tax_2025.jpg', 880000, 'image/jpeg', 'Pending', 8),
  d('d4', 'p1', 'Khata Certificate', 'Khata Certificate', 'khata.pdf', 640000, 'application/pdf', 'Unverified', 5),
  d('d5', 'p2', 'Sale Deed - Hosur Road', 'Sale Deed', 'sale_deed_hosur.pdf', 3100000, 'application/pdf', 'Verified', 90),
  d('d6', 'p2', 'Encumbrance Certificate', 'Encumbrance Certificate', 'ec_hosur.pdf', 410000, 'application/pdf', 'Pending', 12),
  d('d7', 'p2', 'Property Tax Receipt 2024', 'Property Tax Receipt', 'tax_hosur_2024.png', 720000, 'image/png', 'Unverified', 20),
  d('d8', 'p3', 'Sale Deed - Farmland', 'Sale Deed', 'sale_deed_farm.pdf', 2750000, 'application/pdf', 'Verified', 120),
  d('d9', 'p3', 'RTC Extract', 'RTC / Pahani', 'rtc_208_2a.pdf', 300000, 'application/pdf', 'Pending', 4),
]
const a = (id, action, target, days, hours, status = 'Success') => ({ id, userId: 'u1', user: 'Ananya Rao', action, target, status, timestamp: ago(days, hours) })
export const seedActivity = [
  a('a1', 'Viewed property', 'Lakeview Apartment 4B', 0, 3),
  a('a2', 'Uploaded document', 'Khata Certificate', 5, 1),
  a('a3', 'Ran AI analysis', 'Sale Deed - Apartment 4B', 6, 2),
  a('a4', 'Uploaded document', 'RTC Extract', 4, 0),
  a('a5', 'Verified integrity', 'Encumbrance Certificate 2021-24', 32, 1),
  a('a6', 'Shared document', 'Sale Deed - Hosur Road', 14, 4),
  a('a7', 'Added property', 'Tumakuru Farmland', 150, 0),
]

export const seedAnalyses = [{ id: 'an1', docId: 'd1', docName: seedDocuments[0].name, propertyId: 'p1', propertyName: seedProperties[0].name, createdAt: ago(6, 2), result: generateAnalysis(seedDocuments[0], seedProperties[0]) }]
export const seedVerifications = seedDocuments.filter((x) => x.status === 'Verified').map((x, i) => ({
  id: `v${i + 1}`, docId: x.id, docName: x.name, propertyId: x.propertyId, result: 'Match', storedHash: x.hash, computedHash: x.hash, simulated: true, mode: 'sample metadata', timestamp: x.verifiedAt,
}))
export const seedShares = [
  { id: 's1', propertyId: 'p2', propertyName: 'Hosur Road House', documentIds: ['d5'], docNames: ['Sale Deed - Hosur Road'], recipientName: 'Adv. Suresh Nair', recipientEmail: 'suresh.nair@example.com', permission: 'View only', createdAt: ago(14, 4), expiresAt: ago(7), revoked: false, token: 'a41f9c02be77d310c5e8a912', link: 'https://propvault.demo/s/a41f9c02be77d310c5e8a912' },
  { id: 's2', propertyId: 'p1', propertyName: 'Lakeview Apartment 4B', documentIds: ['d1', 'd2'], docNames: ['Sale Deed - Apartment 4B', 'Encumbrance Certificate 2021-24'], recipientName: 'Canara Housing Finance', recipientEmail: 'loans@example.com', permission: 'Download', createdAt: ago(2), expiresAt: new Date(Date.now() + 12 * 864e5).toISOString(), revoked: false, token: '7be20d51c93a64f8e1b0d227', link: 'https://propvault.demo/s/7be20d51c93a64f8e1b0d227' },
]
