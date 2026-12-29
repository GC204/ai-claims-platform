import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { getClaim, triggerAgentRun, recordApproval, getAgentResult, getAgentTraces } from '../api'
import { FileText, ShieldCheck, AlertTriangle, Edit3, Loader2, CheckCircle, XCircle, User, Calendar, CreditCard, DollarSign, FileText as FileTextIcon, Mail } from 'lucide-react'

function statusColor(status) {
  switch (status) {
    case 'INTAKE': return 'status-intake'
    case 'PROCESSING': return 'status-processing'
    case 'PENDING_REVIEW': return 'status-pending-review'
    case 'APPROVED': return 'status-approved'
    case 'REJECTED': return 'status-rejected'
    default: return 'bg-gray-100 text-gray-800'
  }
}

function riskBadge(score) {
  if (score >= 70) return 'bg-red-100 text-red-700'
  if (score >= 40) return 'bg-yellow-100 text-yellow-700'
  return 'bg-green-100 text-green-700'
}

export default function ClaimDetail() {
  const { claimId } = useParams()
  const navigate = useNavigate()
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

  // Find trace by agent name
  const getTrace = (agentName) =>
    agentTraces.find(t => t.agentName?.toLowerCase() === agentName.toLowerCase())

  const extractor = getTrace('extractor')
  const coverage = getTrace('coverage')
  const fraud = getTrace('fraud')
  const draft = getTrace('draft')

  if (loading) return <div className="text-center py-20"><Loader2 className="w-8 h-8 animate-spin" /></div>

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <Link to="/dashboard" className="text-blue-600 hover:underline text-sm mb-2 block">← Back to Dashboard</Link>
          <h1 className="text-2xl font-bold">Claim {claim.claimNumber}</h1>
          <p className="text-gray-500">{claim.claimantName}</p>
        </div>
        <span className={`status-badge ${statusColor(claim.status)}`}>
          {claim.status.replace(/_/g, ' ')}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <User className="w-4 h-4" /> Claim Details
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Loss Type</span>
              <span className="font-medium capitalize">{claim.lossType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Loss Date</span>
              <span className="font-medium">{claim.lossDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Policy Number</span>
              <span className="font-medium">{claim.policyNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Claimed Amount</span>
              <span className="font-medium font-mono">${claim.claimedAmount?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-100">
              <span className="text-gray-500">Document</span>
              <span className="text-gray-400">{claim.documentUrl || 'Not uploaded'}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" /> AI Agent Actions
          </h3>
          {claim.status === 'INTAKE' && (
            <button
              onClick={handleRunAgents}
              disabled={agentLoading}
              className="w-full btn-primary mb-6"
            >
              {agentLoading ? 'Running Agents...' : 'Start Multi-Agent Review'}
            </button>
          )}
          {claim.status === 'PENDING_REVIEW' && (
            <div className="space-y-4">
              <label className="text-sm font-medium text-gray-700">Adjuster Notes</label>
              <textarea
                className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                rows={3}
                value={decision}
                onChange={e => setDecision(e.target.value)}
                placeholder="Enter your notes for this decision..."
              />
              <div className="flex gap-2">
                <button onClick={handleApprove} className="flex-1 btn-success">Approve</button>
                <button onClick={handleReject} className="flex-1 btn-danger">Reject</button>
              </div>
            </div>
          )}
          {claim.status === 'APPROVED' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-green-800 flex items-center gap-2">
              <CheckCircle className="w-5 h-5" /> Claim has been APPROVED
            </div>
          )}
          {claim.status === 'REJECTED' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-800 flex items-center gap-2">
              <XCircle className="w-5 h-5" /> Claim has been REJECTED
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Status History
          </h3>
          <div className="text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Current Status</span>
              <span className={`font-medium ${statusColor(claim.status)}`}>
                {claim.status.replace(/_/g, ' ')}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-100">
              <span className="text-gray-500">Created</span>
              <span className="font-medium">{new Date(claim.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>

      {agentTraces.length > 0 && (
        <>
          <div className="card">
            <h3 className="font-semibold mb-6 flex items-center gap-2">
              <FileTextIcon className="w-4 h-4" /> Agent Review
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              Review the AI agent findings before making your decision.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Extractor */}
              <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-600" /> Extractor
                </h4>
                {extractor?.outputPayload ? (
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Claimant</span>
                      <span className="font-medium">{extractor.outputPayload.claimant_name || 'Not found'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Loss Type</span>
                      <span className="font-medium capitalize">{extractor.outputPayload.loss_type || 'Not found'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Loss Date</span>
                      <span className="font-medium">{extractor.outputPayload.loss_date || 'Not found'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Claimed Amount</span>
                      <span className="font-medium font-mono">
                        ${extractor.outputPayload.claimed_amount ? Number(extractor.outputPayload.claimed_amount).toLocaleString() : 'Not found'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Policy Number</span>
                      <span className="font-medium">{extractor.outputPayload.policy_number || 'Not found'}</span>
                    </div>
                    <div className="pt-2 border-t border-gray-200">
                      <span className="text-gray-500 text-xs">Description</span>
                      <p className="text-gray-700 text-sm mt-1">{extractor.outputPayload.description || 'No description provided'}</p>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-gray-200">
                      <span className="text-gray-500 text-xs">Confidence</span>
                      <span className="font-medium">{extractor.outputPayload.confidence ? Math.round(Number(extractor.outputPayload.confidence) * 100) + '%' : 'N/A'}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">No extraction data available</p>
                )}
              </div>

              {/* Coverage */}
              <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-gray-600" /> Coverage
                </h4>
                {coverage?.outputPayload ? (
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Covered</span>
                      <span className={`font-medium ${coverage.outputPayload.covered ? 'text-green-700' : 'text-red-700'}`}>
                        {coverage.outputPayload.covered === true ? 'Yes' : 'No'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Coverage Limit</span>
                      <span className="font-medium font-mono">
                        ${coverage.outputPayload.coverage_limit ? Number(coverage.outputPayload.coverage_limit).toLocaleString() : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Deductible</span>
                      <span className="font-medium font-mono">
                        ${coverage.outputPayload.deductible ? Number(coverage.outputPayload.deductible).toLocaleString() : 'N/A'}
                      </span>
                    </div>
                    {coverage.outputPayload.exclusion_reasons && coverage.outputPayload.exclusion_reasons.length > 0 && (
                      <div className="pt-2 border-t border-gray-200">
                        <span className="text-gray-500 text-xs">Exclusion Reasons</span>
                        <ul className="list-disc list-inside text-sm text-gray-700 mt-1 space-y-1">
                          {coverage.outputPayload.exclusion_reasons.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 border-t border-gray-200">
                      <span className="text-gray-500 text-xs">Confidence</span>
                      <span className="font-medium">{coverage.outputPayload.confidence ? Math.round(Number(coverage.outputPayload.confidence) * 100) + '%' : 'N/A'}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">No coverage data available</p>
                )}
              </div>

              {/* Fraud */}
              <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-gray-600" /> Fraud Assessment
                </h4>
                {fraud?.outputPayload ? (
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Risk Score</span>
                      <span className={`font-bold ${riskBadge(Number(fraud.outputPayload.risk_score || 0))}`}>
                        {fraud.outputPayload.risk_score}/100
                      </span>
                    </div>
                    <div className="pt-2 border-t border-gray-200">
                      <span className="text-gray-500 text-xs">Reasoning</span>
                      <p className="text-gray-700 text-sm mt-1">{fraud.outputPayload.reasoning || 'No reasoning provided'}</p>
                    </div>
                    {fraud.outputPayload.flags && fraud.outputPayload.flags.length > 0 && (
                      <div className="pt-2 border-t border-gray-200">
                        <span className="text-gray-500 text-xs">Flags</span>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {fraud.outputPayload.flags.map((f, i) => (
                            <span key={i} className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded border border-orange-200">
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">No fraud data available</p>
                )}
              </div>

              {/* Draft */}
              <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-600" /> Draft Letter
                </h4>
                {draft?.outputPayload ? (
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Recommended Settlement</span>
                      <span className="font-medium font-mono">
                        ${draft.outputPayload.recommended_settlement_amount ? Number(draft.outputPayload.recommended_settlement_amount).toLocaleString() : 'N/A'}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-gray-200">
                      <span className="text-gray-500 text-xs">Letter Text</span>
                      <div className="bg-white p-3 rounded border border-gray-100 text-sm text-gray-700 mt-1 max-h-48 overflow-y-auto">
                        {draft.outputPayload.letter_text || 'No letter generated'}
                      </div>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-gray-200">
                      <span className="text-gray-500 text-xs">Next Steps</span>
                      <span className="font-medium">{draft.outputPayload.next_steps || 'N/A'}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">No draft data available</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}