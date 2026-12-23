// SIMULATED analysis. Builds a plausible report from the property record and templates. No OCR or AI model runs.
const SELLERS = ['Meenakshi Iyer', 'Rajendra Gowda', 'Sunita Hegde', 'Kiran Shetty']
const num = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
const year = (d) => new Date(d).getFullYear()

export function generateAnalysis(doc, property) {
  const n = num(doc.id + doc.name)
  const city = (property.location.split(',')[1] || property.location).trim()
  const seller = SELLERS[n % SELLERS.length]
  const owner = property.owner
  const altSurvey = property.surveyNo.replace(/.$/, (c) => (c === '9' ? '8' : String(Number.isNaN(+c) ? 'X' : +c + 1)))
  const altOwner = owner.split(' ')[0].slice(0, -1) + ' ' + owner.split(' ').slice(1).join(' ')

  const registration = [
    { label: 'Registration number', value: property.registrationNo },
    { label: 'Sub-Registrar office', value: `${city} Sub-Registrar Office` },
    { label: 'Survey number', value: property.surveyNo },
  ]
  const T = {
    'Sale Deed': {
      parties: [{ name: seller, role: 'Seller' }, { name: owner, role: 'Purchaser' }, { name: 'Two witnesses', role: 'Witnesses' }],
      dates: [{ label: 'Date of execution', value: property.registrationDate }, { label: 'Date of registration', value: property.registrationDate }],
      missing: ['Stamp duty amount is not clearly stated', 'Witness addresses were not found'],
    },
    'Encumbrance Certificate': {
      parties: [{ name: owner, role: 'Applicant' }, { name: `${city} Sub-Registrar`, role: 'Issuing authority' }],
      dates: [{ label: 'Period covered', value: `${year(property.registrationDate)} to ${new Date().getFullYear()}` }, { label: 'Date of issue', value: doc.uploadedAt }],
      missing: ['Certificate serial number was not found'],
    },
    'Property Tax Receipt': {
      parties: [{ name: owner, role: 'Assessee' }, { name: 'Local municipal authority', role: 'Collecting body' }],
      dates: [{ label: 'Payment date', value: doc.uploadedAt }, { label: 'Assessment year', value: String(new Date().getFullYear() - 1) }],
      missing: ['Receipt number is partly unreadable'],
    },
    'RTC / Pahani': {
      parties: [{ name: owner, role: 'Cultivator / Owner' }],
      dates: [{ label: 'Extract date', value: doc.uploadedAt }, { label: 'Crop season', value: 'Kharif' }],
      missing: ['Crop details section is blank'],
    },
  }
  const t = T[doc.category] || {
    parties: [{ name: owner, role: 'Named party' }],
    dates: [{ label: 'Document date', value: doc.uploadedAt }],
    missing: ['No category-specific fields were identified'],
  }
  const pool = [
    null,
    { severity: 'Medium', text: `The owner name appears as "${altOwner}" on one page and "${owner}" elsewhere.` },
    { severity: 'High', text: `Survey number "${altSurvey}" in the document does not match "${property.surveyNo}" on the property record.` },
    { severity: 'Low', text: 'The registration date in the header is one day later than the date on the property record.' },
  ]
  const flag = pool[n % pool.length]
  return {
    simulated: true,
    engine: 'Template-based simulation',
    generatedAt: new Date().toISOString(),
    parties: t.parties, dates: t.dates, registration,
    inconsistencies: flag ? [flag] : [],
    missing: t.missing,
  }
}
