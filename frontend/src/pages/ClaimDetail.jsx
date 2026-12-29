import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getClaim, triggerAgentRun, recordApproval, getAgentResult, getAgentTraces } from '../api'
import { FileText, ShieldCheck, AlertTriangle, Edit3, Loader2 } from 'lucide-react'

export default function ClaimDetail() {
  const { claimId } = useParams()
  const [claim, setClaim] = useState(null)
  const [loading, setLoading] = useState(true)
  const [agentTraces, setAgentTraces] = useState([])
  const [agentLoading, setAgentLoading] = useState(false)
  const [decision, setDecision] = useState('')

  useEffect(() => {
    loadClaim()
    loadTraces()
  }, [claimId])

  async function loadClaim() {
    setLoading(true)
    try {
      const res = await getClaim(claimId)
      setClaim(res.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function loadTraces() {
    try {
      const res = await getAgentTraces(claimId)
      setAgentTraces(res.data || [])
    } catch (e) {
      console.error(e)
    }
  }

  async function handleRunAgents() {
    setAgentLoading(true)
    try {
      await triggerAgentRun(claimId)
      // Poll for result
      const interval = setInterval(async () => {
        try {
          const res = await getAgentResult(claimId)
          clearInterval(interval)
          setAgentLoading(false)
          loadClaim()
          loadTraces()
        } catch (e) {
          // Still running
        }
      }, 3000)
      setTimeout(() => clearInterval(interval), 60000)
    } catch (e) {
      setAgentLoading(false)
      alert('Failed to start agent run')
    }
  }

  async function handleApprove() {
    try {
      await recordApproval({
        claimId,
        decision: 'APPROVED',
        adjusterId: '00000000-0000-0000-0000-000000000001',
        notes: decision,
      })
      loadClaim()
    } catch (e) {
      alert('Failed to record approval')
    }
  }

  async function handleReject() {
    try {
      await recordApproval({
        claimId,
        decision: 'REJECTED',
        adjusterId: '00000000-0000-0000-0000-000000000001',
        notes: decision,
      })
      loadClaim()
    } catch (e) {
      alert('Failed to record rejection')
    }
  }

  if (loading) return <div className="text-center py-20"><Loader2 className="w-8 h-8 animate-spin" /></div>

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">Claim {claim.claimNumber}</h1>
          <p className="text-gray-500">{claim.claimantName}</p>
        </div>
        <span className={`status-badge ${
          claim.status === 'APPROVED' ? 'status-approved' :
          claim.status === 'REJECTED' ? 'status-rejected' :
          claim.status === 'PENDING_REVIEW' ? 'status-pending-review' :
          claim.status === 'PROCESSING' ? 'status-processing' : 'status-intake'
        }`}>
          {claim.status.replace(/_/g, ' ')}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-2 flex items-center gap-2">
            <FileText className="w-4 h-4" /> Claim Details
          </h3>
          <p className="text-sm text-gray-600"><strong>Loss Type:</strong> {claim.lossType}</p>
          <p className="text-sm text-gray-600"><strong>Loss Date:</strong> {claim.lossDate}</p>
          <p className="text-sm text-gray-600"><strong>Policy:</strong> {claim.policyNumber}</p>
          <p className="text-sm text-gray-600"><strong>Claimed Amount:</strong> ${claim.claimedAmount?.toLocaleString()}</p>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" /> AI Agent Actions
          </h3>
          {claim.status === 'INTAKE' && (
            <button
              onClick={handleRunAgents}
              disabled={agentLoading}
              className="w-full btn-primary mb-4"
            >
              {agentLoading ? 'Running Agents...' : 'Start Multi-Agent Review'}
            </button>
          )}
          {claim.status === 'PENDING_REVIEW' && (
            <div className="space-y-3">
              <label className="text-sm font-medium">Adjuster Notes</label>
              <textarea
                className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                rows={3}
                value={decision}
                onChange={e => setDecision(e.target.value)}
              />
              <div className="flex gap-2">
                <button onClick={handleApprove} className="flex-1 btn-success">Approve</button>
                <button onClick={handleReject} className="flex-1 btn-danger">Reject</button>
              </div>
            </div>
          )}
          {claim.status === 'APPROVED' && (
            <div className="bg-green-50 border border-green-200 rounded p-3 text-sm text-green-800">
              Claim has been APPROVED
            </div>
          )}
          {claim.status === 'REJECTED' && (
            <div className="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-800">
              Claim has been REJECTED
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="font-semibold mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Status History
          </h3>
          <p className="text-sm text-gray-600">{claim.status}</p>
          <p className="text-sm text-gray-500">Created: {new Date(claim.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      {agentTraces.length > 0 && (
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4" /> Agent Trace & Results
          </h3>
          <div className="space-y-4">
            {agentTraces.map(trace => (
              <div key={trace.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-medium text-gray-900 capitalize">{trace.agentName}</span>
                  {trace.durationMs && (
                    <span className="text-xs text-gray-500">{trace.durationMs}ms</span>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-1">Input</p>
                    <pre className="text-xs overflow-x-auto bg-white p-2 rounded border border-gray-100">{JSON.stringify(trace.inputPayload, null, 2)}</pre>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 mb-1">Output</p>
                    <pre className="text-xs overflow-x-auto bg-white p-2 rounded border border-gray-100">{JSON.stringify(trace.outputPayload, null, 2)}</pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}