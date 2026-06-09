import { useState, useEffect } from 'react'
import './App.css'

interface Target {
  id?: number
  name: string
  ip_address: string
  status: string
  priority: string
  attack_type?: string
  description?: string
  containment_actions?: string[]
}

function App() {
  const [targets, setTargets] = useState<Target[]>([])
  const [loading, setLoading] = useState(true)
  const [newTarget, setNewTarget] = useState({ name: '', ip_address: '', description: '', priority: 'medium', attack_type: '' })

  useEffect(() => {
    fetchTargets()
  }, [])

  const fetchTargets = async () => {
    try {
      const response = await fetch('http://localhost:8001/api/targets')
      const data = await response.json()
      setTargets(data.targets || [])
    } catch (error) {
      console.error('Failed to fetch targets:', error)
    } finally {
      setLoading(false)
    }
  }

  const createTarget = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch('http://localhost:8001/api/targets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newTarget, status: 'pending' })
      })
      const data = await response.json()
      setTargets([...targets, data])
      setNewTarget({ name: '', ip_address: '', description: '' })
    } catch (error) {
      console.error('Failed to create target:', error)
    }
  }

  const deleteTarget = async (id: number) => {
    try {
      await fetch(`http://localhost:8001/api/targets/${id}`, { method: 'DELETE' })
      setTargets(targets.filter(t => t.id !== id))
    } catch (error) {
      console.error('Failed to delete target:', error)
    }
  }

  const updateStatus = async (id: number, status: string) => {
    try {
      await fetch(`http://localhost:8001/api/targets/${id}/status?status=${status}`, { method: 'PUT' })
      fetchTargets()
    } catch (error) {
      console.error('Failed to update status:', error)
    }
  }

  const addContainmentAction = async (id: number, action: string) => {
    try {
      await fetch(`http://localhost:8001/api/targets/${id}/containment-action?action=${encodeURIComponent(action)}`, { method: 'POST' })
      fetchTargets()
    } catch (error) {
      console.error('Failed to add containment action:', error)
    }
  }

  if (loading) return <div className="loading">Loading KALI-CORE...</div>

  return (
    <div className="app">
      <header className="header">
        <h1>🎯 KALI-CORE V3.0</h1>
        <p>Target Management System</p>
      </header>

      <div className="container">
        <form onSubmit={createTarget} className="form">
          <h2>Add New Target</h2>
          <input
            type="text"
            placeholder="Target Name"
            value={newTarget.name}
            onChange={(e) => setNewTarget({ ...newTarget, name: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="IP Address"
            value={newTarget.ip_address}
            onChange={(e) => setNewTarget({ ...newTarget, ip_address: e.target.value })}
            required
          />
          <select
            value={newTarget.priority}
            onChange={(e) => setNewTarget({ ...newTarget, priority: e.target.value })}
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
            <option value="critical">CRITICAL</option>
          </select>
          <input
            type="text"
            placeholder="Attack Type (ddos, malware, phishing, etc)"
            value={newTarget.attack_type}
            onChange={(e) => setNewTarget({ ...newTarget, attack_type: e.target.value })}
          />
          <input
            type="text"
            placeholder="Description"
            value={newTarget.description}
            onChange={(e) => setNewTarget({ ...newTarget, description: e.target.value })}
          />
          <button type="submit">Add Target</button>
        </form>

        <div className="targets">
          <h2>Targets ({targets.length})</h2>
          {targets.length === 0 ? (
            <p className="empty">No targets yet. Add your first target above.</p>
          ) : (
            targets.map((target) => (
              <div key={target.id} className={`target-card ${target.priority === 'critical' ? 'critical' : ''}`}>
                <div className="target-info">
                  <h3>{target.name}</h3>
                  <p>IP: {target.ip_address}</p>
                  <p>Priority: <span className={`priority ${target.priority}`}>{target.priority.toUpperCase()}</span></p>
                  <p>Status: <span className={`status ${target.status}`}>{target.status}</span></p>
                  {target.attack_type && <p>Attack Type: {target.attack_type}</p>}
                  {target.description && <p>{target.description}</p>}
                  {target.containment_actions && target.containment_actions.length > 0 && (
                    <div className="actions">
                      <p>Containment Actions:</p>
                      <ul>
                        {target.containment_actions.map((action, idx) => (
                          <li key={idx}>{action}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                <div className="target-actions">
                  <button onClick={() => target.id && updateStatus(target.id, 'investigating')} className="action-btn investigate">
                    Investigate
                  </button>
                  <button onClick={() => target.id && updateStatus(target.id, 'containing')} className="action-btn contain">
                    Contain
                  </button>
                  <button onClick={() => target.id && updateStatus(target.id, 'contained')} className="action-btn contained">
                    Mark Contained
                  </button>
                  <button onClick={() => target.id && deleteTarget(target.id)} className="delete-btn">
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default App
