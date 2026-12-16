import { useAuth } from '../context/AuthContext.jsx'
import HttpErrorPage from './HttpErrorPage.jsx'

/** Shows the page only to administrators; guests are asked to sign in, customers are told they may not enter. */
export default function RequireAdmin({ children }) {
  const { user } = useAuth()

  if (user === undefined) return null
  if (user === null) return <HttpErrorPage status={401} />
  if (user.role !== 'ADMIN') return <HttpErrorPage status={403} />
  return children
}
