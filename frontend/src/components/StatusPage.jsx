import './Cover.css'
import './StatusPage.css'

/**
 * A full-page message for a missing page or a failure, drawn like a book of the shop: a cover carrying the code,
 * then a title, one sentence and the next steps as children.
 */
export default function StatusPage({ icon: Icon, code, title, text, children }) {
  return (
    <div className="container page status-page">
      <div className={`cover cover-generated cover-v${Number(code ?? 0) % 4} status-page-cover`} aria-hidden="true">
        <Icon className="status-page-icon" size={32} strokeWidth={1.5} />
        {code && <span className="cover-title status-page-code">{code}</span>}
        <span className="cover-rule" />
        <span className="cover-author">Bookora</span>
      </div>
      <div className="status-page-copy">
        <h1>{title}</h1>
        <p className="muted status-page-text">{text}</p>
        {children && <div className="status-page-actions">{children}</div>}
      </div>
    </div>
  )
}
