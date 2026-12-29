import { useState } from 'react'
import { createClaim } from '../api'
import { FileText, User, Calendar, CreditCard } from 'lucide-react'

export default function NewClaim() {
  const [form, setForm] = useState({
    claimNumber: '',
    claimantName: '',
    lossType: '',
    lossDate: '',
    claimedAmount: '',
    policyNumber: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setMessage('')
    try {
      const res = await createClaim({
        ...form,
        claimedAmount: parseFloat(form.claimedAmount),
      })
      setMessage(`Claim created: ${res.data.claimNumber}`)
      setForm({
        claimNumber: '',
        claimantName: '',
        lossType: '',
        lossDate: '',
        claimedAmount: '',
        policyNumber: '',
      })
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to create claim')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <h2 className="text-xl font-bold mb-6">New Claim Intake</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">Claim Number</label>
            <input
              className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              value={form.claimNumber}
              onChange={e => setForm({ ...form, claimNumber: e.target.value })}
              placeholder="e.g. CLM-2024-001"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Claimant Name</label>
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-gray-400" />
              <input
                className="flex-1 border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                value={form.claimantName}
                onChange={e => setForm({ ...form, claimantName: e.target.value })}
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Loss Type</label>
            <select
              className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              value={form.lossType}
              onChange={e => setForm({ ...form, lossType: e.target.value })}
              required
            >
              <option value="">Select type</option>
              <option value="auto_collision">Auto Collision</option>
              <option value="property_fire">Property Fire</option>
              <option value="theft">Theft</option>
              <option value="water_damage">Water Damage</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Loss Date</label>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gray-400" />
              <input
                type="date"
                className="flex-1 border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                value={form.lossDate}
                onChange={e => setForm({ ...form, lossDate: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">Claimed Amount</label>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">$</span>
              <input
                type="number"
                className="flex-1 border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                value={form.claimedAmount}
                onChange={e => setForm({ ...form, claimedAmount: e.target.value })}
                step="0.01"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Policy Number</label>
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-gray-400" />
              <input
                className="flex-1 border rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                value={form.policyNumber}
                onChange={e => setForm({ ...form, policyNumber: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
            >
              {submitting ? 'Creating...' : 'Create Claim'}
            </button>
          </div>
        </form>
        {message && (
          <div className="mt-4 p-3 rounded bg-green-100 text-green-800 text-sm">
            {message}
          </div>
        )}
      </div>
    </div>
  )
}