import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const getVendors    = ()       => api.get('/vendors')
export const getInvoices   = ()       => api.get('/invoices')
export const createInvoice = (data)   => api.post('/invoices', data)
export const approveInvoice = (data)  => api.post('/invoices/approve', data)
export const getExceptions = ()       => api.get('/exceptions')
export const agentQuery    = (query)  => api.post('/agent/query', { query })
