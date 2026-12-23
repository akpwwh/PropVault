import { useState } from 'react'
import Modal from '../common/Modal'
import Field from '../common/Field'
import { PROPERTY_TYPES } from '../../data/checklists'

const BLANK = { name: '', type: PROPERTY_TYPES[0], location: '', owner: '', registrationNo: '', registrationDate: '', surveyNo: '' }

export default function PropertyForm({ property, onSave, onClose }) {
  const [f, setF] = useState(property ? { ...BLANK, ...property } : BLANK)
  const [err, setErr] = useState({})
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const x = {}
    if (f.name.trim().length < 3) x.name = 'Enter a property name (at least 3 characters).'
    if (!f.location.trim()) x.location = 'Location is required.'
    if (!f.owner.trim()) x.owner = 'Owner name is required.'
    if (f.registrationNo.trim().length < 5) x.registrationNo = 'Enter the registration number (at least 5 characters).'
    if (!f.registrationDate) x.registrationDate = 'Registration date is required.'
    else if (new Date(f.registrationDate) > new Date()) x.registrationDate = 'Date cannot be in the future.'
    if (!f.surveyNo.trim()) x.surveyNo = 'Survey / plot number is required.'
    setErr(x)
    if (Object.keys(x).length === 0) { onSave({ ...f, name: f.name.trim(), location: f.location.trim(), owner: f.owner.trim(), registrationNo: f.registrationNo.trim(), surveyNo: f.surveyNo.trim() }); onClose() }
  }
  return (
    <Modal title={property ? 'Edit property' : 'Add property'} onClose={onClose}
      footer={<><button className="btn-outline" onClick={onClose}>Cancel</button><button className="btn-primary" form="property-form">{property ? 'Save changes' : 'Add property'}</button></>}>
      <form id="property-form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Field label="Property name" error={err.name} htmlFor="pname"><input id="pname" className="input" value={f.name} onChange={set('name')} /></Field></div>
        <Field label="Property type" hint="Decides which documents are required." htmlFor="ptype">
          <select id="ptype" className="input" value={f.type} onChange={set('type')}>{PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field label="Location" error={err.location} htmlFor="ploc"><input id="ploc" className="input" placeholder="Area, City" value={f.location} onChange={set('location')} /></Field>
        <Field label="Owner(s)" error={err.owner} htmlFor="powner"><input id="powner" className="input" value={f.owner} onChange={set('owner')} /></Field>
        <Field label="Survey / plot no." error={err.surveyNo} htmlFor="psurvey"><input id="psurvey" className="input" value={f.surveyNo} onChange={set('surveyNo')} /></Field>
        <Field label="Registration no." error={err.registrationNo} htmlFor="preg"><input id="preg" className="input" value={f.registrationNo} onChange={set('registrationNo')} /></Field>
        <Field label="Registration date" error={err.registrationDate} htmlFor="pdate"><input id="pdate" type="date" className="input" value={f.registrationDate} onChange={set('registrationDate')} /></Field>
      </form>
    </Modal>
  )
}
