import { Link, useLocation } from 'react-router-dom'
import { Compass, FileWarning, Hourglass, Lock, ServerCrash, ShieldAlert, Unplug } from 'lucide-react'
import StatusPage from './StatusPage.jsx'
import { t } from '../i18n/t.js'
import { usePageMeta } from '../hooks/usePageMeta.js'

const ICONS = { 401: Lock, 403: ShieldAlert, 404: Compass, 413: FileWarning, 429: Hourglass, 500: ServerCrash, 503: Unplug }

// A request that got no answer at all (the server is off) has no status.
function pageFor(status) {
  if (ICONS[status]) return status
  return !status || status === 502 || status === 504 ? 503 : 500
}

/** The full page shown for an HTTP error. */
export default function HttpErrorPage({ status }) {
  const code = pageFor(status)
  const { pathname } = useLocation()
  usePageMeta({ title: t(`http.${code}.title`), noindex: true })

  return (
    <StatusPage icon={ICONS[code]} code={String(code)} title={t(`http.${code}.title`)} text={t(`http.${code}.text`)}>
      {code === 401 && <Link to="/login" state={{ from: pathname }} className="btn">{t('nav.signIn')}</Link>}
      {(code === 429 || code >= 500) && (
        <button type="button" className="btn" onClick={() => window.location.reload()}>{t('error.reload')}</button>
      )}
      <Link to="/" className={code === 403 || code === 404 ? 'btn' : 'btn btn-outline'}>{t('notFound.home')}</Link>
      {(code === 403 || code === 404) && <Link to="/books" className="btn btn-outline">{t('common.browse')}</Link>}
    </StatusPage>
  )
}
