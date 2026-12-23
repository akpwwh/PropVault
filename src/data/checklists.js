// Required documents per property type. Category names match document categories.
export const PROPERTY_TYPES = ['Residential Apartment', 'Independent House', 'Agricultural Land', 'Commercial Property']

export const CHECKLISTS = {
  'Residential Apartment': ['Sale Deed', 'Encumbrance Certificate', 'Property Tax Receipt', 'Khata Certificate', 'Occupancy Certificate', 'Society NOC'],
  'Independent House': ['Sale Deed', 'Encumbrance Certificate', 'Property Tax Receipt', 'Khata Certificate', 'Building Plan Approval'],
  'Agricultural Land': ['Sale Deed', 'RTC / Pahani', 'Mutation Record', 'Encumbrance Certificate', 'Survey Sketch'],
  'Commercial Property': ['Sale Deed', 'Encumbrance Certificate', 'Property Tax Receipt', 'Trade Licence', 'Occupancy Certificate', 'Fire Safety Certificate'],
}
export const DOCUMENT_CATEGORIES = [...new Set(Object.values(CHECKLISTS).flat()), 'Other']
