import axios from 'axios'

const API_BASE = '/api'

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const listClaims = (status) => api.get('/claims', { params: status ? { status } : {} })
export const getClaim = (id) => api.get(`/claims/${id}`)
export const createClaim = (data) => api.post('/claims', data)
export const triggerAgentRun = (claimId) => api.post(`/claims/${claimId}/agent-runs`)
export const recordApproval = (data) => api.post('/approvals', data)
export const getAgentStatus = (runId) => api.get(`/agent-runs/${runId}/status`)
export const getAgentResult = (runId) => api.get(`/agent-runs/${runId}/result`)
export const getAgentTraces = (claimId) => api.get(`/claims/${claimId}/agent-traces`)