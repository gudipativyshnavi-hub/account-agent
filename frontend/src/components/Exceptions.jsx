import React, { useEffect, useState } from 'react'
import { getExceptions } from '../api'

export default function Exceptions() {
  const [exceptions, setExceptions] = useState([])

  useEffect(() => {
    getExceptions().then(r => setExceptions(r.data)).catch(() => {})
  }, [])

  return (
    <div className="section">
      <h2>Exception History & Resolutions</h2>
      {exceptions.length === 0 ? (
        <div className="empty">No exceptions recorded yet.</div>
      ) : (
        <table>
          <thead>
            <tr><th>Invoice ID</th><th>Reason</th><th>Resolution</th></tr>
          </thead>
          <tbody>
            {exceptions.map((e, i) => (
              <tr key={i}>
                <td>{e.invoice_id}</td>
                <td>{e.reason}</td>
                <td>
                  {e.resolution
                    ? <span className="badge approved">{e.resolution}</span>
                    : <span className="badge pending">Unresolved</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
