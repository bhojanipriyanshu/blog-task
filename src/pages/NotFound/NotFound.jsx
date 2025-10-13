import './NotFound.css'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="notfound">
      <h1 className="title">404</h1>
      <p className="subtitle">Page not found</p>
      <Link to="/" className="home-link">
        Go Home
      </Link>
    </div>
  )
}
