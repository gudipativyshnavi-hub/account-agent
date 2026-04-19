import React, { useEffect, useState } from 'react'
import { getInvoices, getVendors, createInvoice, approveInvoice } from '../api'

export default function Invoices() {
  const [invoices, setInvoices] = useState([])
  const [vendors, setVendors] = useState([])
  const [form, setForm] = useState({ vendor_id: '', invoice_number: '', amount: '', due_date: '', description: '' })
  const [msg, setMsg] = useState('')

  const load = () => {
    getInvoices().then(r => setInvoices(r.data)).catch(() => {})
    getVendors().then(r => setVendors(r.data)).catch(() => {})
  }

  useEffect(() => { load() }, [])

  const submit = async (e) => {
    e.preventDefault()
    try {
      await createInvoice({ ...form, amount: parseFloat(form.amount) })
      setMsg('Invoice submitted successfully.')
      setForm({ vendor_id: '', invoice_number: '', amount: '', due_date: '', description: '' })
      load()
    } catch {
      setMsg('Error submitting invoice.')
    }
  }

  const action = async (invoice_id, act) => {
    const comment = act === 'reject' ? prompt('Reason for rejection?') || '' : ''
    try {
      await approveInvoice({ invoice_id, action: act, comment })
      load()
    } catch {}
  }

  const vendorName = (id) => vendors.find(v => v.id === id)?.name || id

  return (
    <div>
      <div className="section">
        <h2>Submit New Invoice</h2>
        <form onSubmit={submit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Vendor</label>
              <select value={form.vendor_id} onChange={e => setForm({ ...form, vendor_id: e.target.value })} required>
                <option value="">Select vendor...</option>
                {vendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Invoice Number</label>
              <input value={form.invoice_number} onChange={e => setForm({ ...form, invoice_number: e.target.value })} placeholder="INV-2024-001" required />
            </div>
            <div className="form-group">
              <label>Amount ($)</label>
              <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="0.00" required />
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} required />
            </div>
            <div className="form-group full">
              <label>Description</label>
              <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Invoice description..." required />
            </div>
          </div>
          <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
            <button type="submit" className="btn btn-primary">Submit Invoice</button>
            {msg && <span style={{ color: '#4caf50', fontSize: '0.85rem' }}>{msg}</span>}
          </div>
        </form>
      </div>

      <div className="section">
        <h2>Invoice Queue</h2>
        {invoices.length === 0 ? (
          <div className="empty">No invoices yet. Submit one above.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Vendor</th><th>Invoice #</th><th>Amount</th><th>Due Date</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map(inv => (
                <tr key={inv.id}>
                  <td>{inv.id}</td>
                  <td>{vendorName(inv.vendor_id)}</td>
                  <td>{inv.invoice_number}</td>
                  <td>${inv.amount.toLocaleString()}</td>
                  <td>{inv.due_date}</td>
                  <td><span className={`badge ${inv.status}`}>{inv.status}</span></td>
                  <td>
                    {(inv.status === 'pending' || inv.status === 'discrepancy') && (
                      <div className="action-group">
                        <button className="btn btn-success btn-sm" onClick={() => action(inv.id, 'approved')}>Approve</button>
                        <button className="btn btn-danger btn-sm" onClick={() => action(inv.id, 'reject')}>Reject</button>
                        <button className="btn btn-warn btn-sm" onClick={() => action(inv.id, 'escalate')}>Escalate</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
