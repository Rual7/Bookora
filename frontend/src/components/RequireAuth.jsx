import { useAuth } from '../context/AuthContext.jsx'
import HttpErrorPage from './HttpErrorPage.jsx'

/** Shows the page only to signed-in users; guests get the "sign in first" page. */
export default function RequireAuth({ children }) {
  const { user } = useAuth()

  if (user === undefined) return null
  if (user === null) return <HttpErrorPage status={401} />
  return children
}
