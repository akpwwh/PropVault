export const shareStatus = (s) => (s.revoked ? 'Revoked' : new Date(s.expiresAt) < new Date() ? 'Expired' : 'Active')
