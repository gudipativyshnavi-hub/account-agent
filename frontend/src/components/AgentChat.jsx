import React, { useState, useRef, useEffect } from 'react'
import { agentQuery } from '../api'

const SUGGESTIONS = [
  'Show vendor patterns',
  'Show pending approvals',
  'Show discrepancies',
  'Show exception history',
  'Dashboard summary',
]

export default function AgentChat() {
  const [messages, setMessages] = useState([
    { role: 'agent', text: 'Hi! I\'m your AP Agent. Ask me about vendors, invoices, discrepancies, approvals, or past exceptions.' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async (query) => {
    const q = query || input.trim()
    if (!q) return
    setMessages(prev => [...prev, { role: 'user', text: q }])
    setInput('')
    setLoading(true)
    try {
      const res = await agentQuery(q)
      const d = res.data
      const dataStr = d.data && Object.keys(d.data).length > 0
        ? JSON.stringify(d.data, null, 2)
        : null
      setMessages(prev => [...prev, { role: 'agent', text: d.message, data: dataStr }])
    } catch {
      setMessages(prev => [...prev, { role: 'agent', text: 'Backend not reachable. Make sure the API is running on port 8000.' }])
    }
    setLoading(false)
  }

  return (
    <div className="section">
      <h2>AP Agent Chat</h2>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {SUGGESTIONS.map(s => (
          <button key={s} className="btn btn-sm" style={{ background: '#e3f2fd', color: '#1565c0', border: 'none' }}
            onClick={() => send(s)}>{s}</button>
        ))}
      </div>
      <div className="chat-container">
        <div className="chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`msg ${m.role}`}>
              {m.text}
              {m.data && <pre>{m.data}</pre>}
            </div>
          ))}
          {loading && <div className="msg agent">Thinking...</div>}
          <div ref={bottomRef} />
        </div>
        <div className="chat-input">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="Ask the AP Agent anything..."
          />
          <button className="btn btn-primary" onClick={() => send()}>Send</button>
        </div>
      </div>
    </div>
  )
}
