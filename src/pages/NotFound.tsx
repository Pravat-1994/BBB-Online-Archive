import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'

const NotFound = () => {
  const location = useLocation()

  useEffect(() => {
    console.error('404 Error: User attempted to access non-existent route:', location.pathname)
    document.title = 'Page not found · BBB Online Archive'
  }, [location.pathname])

  return (
    <div className="flex flex-col items-center py-24 text-center">
      <p className="text-6xl font-light text-navy">404</p>
      <p className="mb-6 mt-2 text-lg text-muted">We couldn't find that page.</p>
      <Link to="/library" className="btn-dark px-4 py-2">Go to the Case Library</Link>
    </div>
  )
}

export default NotFound
