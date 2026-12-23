import { CHECKLISTS } from '../data/checklists'

// Returns required items with state: 'Missing' | 'Pending' | 'Unverified' | 'Verified'
export function getChecklist(property, documents) {
  const required = CHECKLISTS[property.type] || []
  const docs = documents.filter((d) => d.propertyId === property.id)
  return required.map((category) => {
    const doc = docs.find((d) => d.category === category)
    return { category, doc, state: doc ? doc.status : 'Missing' }
  })
}
export function completeness(items) {
  if (!items.length) return 0
  return Math.round((items.filter((i) => i.state !== 'Missing').length / items.length) * 100)
}
