import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import ClaimDetail from './pages/ClaimDetail'
import NewClaim from './pages/NewClaim'

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <nav className="bg-blue-800 text-white p-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="text-xl font-bold flex items-center gap-2">
              <span className="text-yellow-400">⚖️</span> AI Claims Platform
            </div>
            <div className="flex gap-4">
              <Link to="/dashboard" className="hover:underline">Dashboard</Link>
              <Link to="/new-claim" className="bg-blue-700 px-3 py-1.5 rounded hover:bg-blue-600">New Claim</Link>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/new-claim" element={<NewClaim />} />
            <Route path="/claim/:claimId" element={<ClaimDetail />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App