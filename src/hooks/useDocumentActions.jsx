import { useState } from 'react'
import { useData } from '../context/DataContext'
import { downloadDoc } from '../utils/files'
import { API_BASE, getAuthToken } from '../services/api'
import PreviewModal from '../components/documents/PreviewModal'
import UploadModal from '../components/documents/UploadModal'
import ConfirmDialog from '../components/common/ConfirmDialog'

// Bundles preview / upload / delete state and their modals so pages stay small.
export default function useDocumentActions() {
  const { properties, addDocuments, deleteDocument } = useData()
  const [preview, setPreview] = useState(null)
  const [del, setDel] = useState(null)
  const [upload, setUpload] = useState(null)
  const find = (id) => properties.find((p) => p.id === id)
  const modals = (
    <>
      {preview && <PreviewModal doc={preview} property={find(preview.propertyId)} onClose={() => setPreview(null)} />}
      {upload && <UploadModal properties={properties} defaultPropertyId={upload.propertyId} defaultCategory={upload.category} onUpload={addDocuments} onClose={() => setUpload(null)} />}
      {del && <ConfirmDialog danger title="Delete document" confirmLabel="Delete" message={`Delete "${del.name}"? This removes it from the property and any stored copy in this browser.`} onConfirm={() => deleteDocument(del.id)} onClose={() => setDel(null)} />}
    </>
  )
  const handleDownload = (d) => {
    const a = document.createElement('a')
    a.href = `${API_BASE}/documents/${d.id}/download?token=${encodeURIComponent(getAuthToken())}`
    a.download = d.fileName || d.name
    document.body.appendChild(a)
    a.click()
    a.remove()
  }
  return { modals, onPreview: setPreview, onDelete: setDel, onDownload: handleDownload, openUpload: (propertyId = '', category = 'Sale Deed') => setUpload({ propertyId, category }) }
}
