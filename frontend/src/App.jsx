import React, { useState } from 'react'
import Dashboard from './components/Dashboard'
import Invoices from './components/Invoices'
import Vendors from './components/Vendors'
import Exceptions from './components/Exceptions'
import AgentChat from './components/AgentChat'

const TABS = ['Dashboard', 'Invoices', 'Vendors', 'Exceptions', 'Agent Chat']

export default function App() {
  const [tab, setTab] = useState('Dashboard')

  return (
    <div className="app">
      <div className="header">
        <span style={{ fontSize: '1.5rem' }}>🤖</span>
        <h1>Accounts Payable Agent</h1>
        <span>AP teams · Invoice Processing · Smart Automation</span>
      </div>
      <nav className="nav">
        {TABS.map(t => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>
        ))}
      </nav>
      <main className="main">
        {tab === 'Dashboard'   && <Dashboard />}
        {tab === 'Invoices'    && <Invoices />}
        {tab === 'Vendors'     && <Vendors />}
        {tab === 'Exceptions'  && <Exceptions />}
        {tab === 'Agent Chat'  && <AgentChat />}
      </main>
    </div>
  )
}
