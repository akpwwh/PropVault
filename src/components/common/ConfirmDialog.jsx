import Modal from './Modal'
export default function ConfirmDialog({ title, message, confirmLabel = 'Confirm', danger, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose} size="sm"
      footer={<><button className="btn-outline" onClick={onClose}>Cancel</button>
        <button className={danger ? 'btn-primary bg-clay border-clay hover:bg-clay/90' : 'btn-primary'} onClick={() => { onConfirm(); onClose() }}>{confirmLabel}</button></>}>
      <p className="text-sm text-espresso">{message}</p>
    </Modal>
  )
}
