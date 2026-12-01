import { AlertTriangle } from 'lucide-react'

// Loading and error messages for anything that comes from the API.
export default function ApiState({ data, error, loading, retry }) {
  if (error) {
    return (
      <div className="notice error" role="alert">
        <AlertTriangle size={18} />
        <span>{error}{data ? ' Showing the last data that loaded.' : ''}</span>
        <button className="btn" onClick={retry}>Try again</button>
      </div>
    )
  }
  if (loading && !data) return <div className="notice" role="status">Loading…</div>
  return null
}
