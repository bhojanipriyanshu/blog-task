import './Loader.css'
export default function Loader({ label = 'Loading...' }) {
  return (
    <div className="loader">
      <span className="spinner" />
      <span className="label">{label}</span>
    </div>
  )
}
