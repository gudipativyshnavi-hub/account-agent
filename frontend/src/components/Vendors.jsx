import React, { useEffect, useState } from 'react'
import { getVendors } from '../api'

export default function Vendors() {
  const [vendors, setVendors] = useState([])

  useEffect(() => {
    getVendors().then(r => setVendors(r.data)).catch(() => {})
  }, [])

  return (
    <div className="section">
      <h2>Vendor Patterns & Payment Terms</h2>
      <table>
        <thead>
          <tr><th>Vendor ID</th><th>Name</th><th>Category</th><th>Payment Terms</th></tr>
        </thead>
        <tbody>
          {vendors.map(v => (
            <tr key={v.id}>
              <td>{v.id}</td>
              <td>{v.name}</td>
              <td>{v.category}</td>
              <td><span className="badge approved">{v.payment_terms}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
