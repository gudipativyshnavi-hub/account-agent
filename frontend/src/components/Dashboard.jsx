import React, { useEffect, useState } from 'react'
import { getInvoices, getVendors, getExceptions } from '../api'

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, discrepancies: 0, vendors: 0 })

  useEffect(() => {
    Promise.all([getInvoices(), getVendors(), getExceptions()]).then(([inv, ven, exc]) => {
      const invoices = inv.data
      setStats({
        total: invoices.length,
        pending: invoices.filter(i => i.status === 'pending').length,
        approved: invoices.filter(i => i.status === 'approved').length,
        discrepancies: invoices.filter(i => i.status === 'discrepancy').length,
        vendors: ven.data.length,
        exceptions: exc.data.length,
      })
    }).catch(() => {})
  }, [])

  return (
    <div>
      <div className="cards">
        <div className="card">
          <h3>Total Invoices</h3>
          <div className="value">{stats.total}</div>
        </div>
        <div className="card warn">
          <h3>Pending Approval</h3>
          <div className="value">{stats.pending}</div>
        </div>
        <div className="card success">
          <h3>Approved</h3>
          <div className="value">{stats.approved}</div>
        </div>
        <div className="card danger">
          <h3>Discrepancies</h3>
          <div className="value">{stats.discrepancies}</div>
        </div>
        <div className="card">
          <h3>Vendors</h3>
          <div className="value">{stats.vendors}</div>
        </div>
      </div>

      <div className="section">
        <h2>About AP Agent</h2>
        <p style={{ color: '#555', lineHeight: 1.7, fontSize: '0.9rem' }}>
          The <strong>Accounts Payable Agent</strong> learns vendor patterns, payment terms, and common
          discrepancies. It remembers past exceptions and resolutions, enabling it to handle edge cases
          that would normally require senior staff — reducing manual workload for AP teams processing
          thousands of invoices.
        </p>
        <ul style={{ marginTop: 12, paddingLeft: 20, color: '#555', fontSize: '0.9rem', lineHeight: 2 }}>
          <li>Auto-detects invoice discrepancies based on vendor patterns</li>
          <li>Routes invoices through approval workflows</li>
          <li>Tracks exceptions and resolutions for future learning</li>
          <li>Provides natural language querying via the Agent Chat tab</li>
        </ul>
      </div>
    </div>
  )
}
