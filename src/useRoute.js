import { useEffect, useState } from 'react'

const ROUTES = ['overview', 'reports', 'orders', 'products', 'customers', 'settings', 'login']

const read = () => {
  const name = window.location.hash.replace(/^#\/?/, '')
  return ROUTES.includes(name) ? name : 'overview'
}

// A few screens do not need a router library; the URL hash is enough.
export default function useRoute() {
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const onChange = () => { setRoute(read()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}
