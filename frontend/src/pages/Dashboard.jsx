import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { listClaims } from '../api'
import { Clock, DollarSign, FileText, User, AlertCircle } from 'lucide-react'

export default function Dashboard() {
  const navigate = useNavigate()
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadClaims()
  }, [])

  async function loadClaims() {
    setLoading(true)
    try {
      const res = await listClaims()
      setClaims(res.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const statusColor = (status) => {
    switch (status) {
      case 'INTAKE': return 'status-intake'
      case 'PROCESSING': return 'status-processing'
      case 'PENDING_REVIEW': return 'status-pending-review'
      case 'APPROVED': return 'status-approved'
      case 'REJECTED': return 'status-rejected'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) return <div className="text-center py-20">Loading claims...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Claims Dashboard</h1>
        <button
          onClick={loadClaims}
          className="btn-primary flex items-center gap-2"
        >
          <Clock className="w-4 h-4" /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard icon={<DollarSign />} title="Total Claims" value={claims.length} />
        <StatCard icon={<FileText />} title="Intake" value={claims.filter(c => c.status === 'INTAKE').length} />
        <StatCard icon={<User />} title="Pending Review" value={claims.filter(c => c.status === 'PENDING_REVIEW').length} />
        <StatCard icon={<AlertCircle />} title="Rejected" value={claims.filter(c => c.status === 'REJECTED').length} />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="p-4 text-sm font-semibold text-gray-600">Claim Number</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Claimant</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Loss Type</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Amount</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Status</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {claims.map(claim => (
              <tr key={claim.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="p-4 font-mono text-sm">{claim.claimNumber}</td>
                <td className="p-4 text-sm">{claim.claimantName}</td>
                <td className="p-4 text-sm capitalize">{claim.lossType}</td>
                <td className="p-4 text-sm font-mono">${claim.claimedAmount?.toLocaleString()}</td>
                <td className="p-4">
                  <span className={`status-badge ${statusColor(claim.status)}`}>
                    {claim.status.replace(/_/g, ' ').toLowerCase()}
                  </span>
                </td>
                <td className="p-4">
                  <button
                    onClick={() => navigate(`/claim/${claim.id}`)}
                    className="btn-primary text-xs px-3 py-1.5"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function StatCard({ icon, title, value }) {
  return (
    <div className="card flex items-center gap-4">
      <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </div>
  )
}