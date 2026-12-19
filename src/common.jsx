import { flushSync } from 'react-dom'
import { KubaiIcon } from './KubaiIcon'

export function Icon({ m, size = 19 }) {
  return (
    <span className="ic" style={{ '--shop-accent': 'oklch(0.65 0.15 ' + m.oklchHue + ')' }}>
      <KubaiIcon size={size} name={m.kubaiIcon} />
    </span>
  )
}
export function Mark() {
  return (
    <svg className="mark" width="29" height="29" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="3.3" strokeLinecap="round">
        {[0, 1, 2].map((i) => (
          <path key={i} d="M3 13 C11 14 9 3 17 5 S21 14 29 6" transform={'translate(0 ' + i * 7 + ')'} />
        ))}
      </g>
    </svg>
  )
}
export function Arrow({ out = false }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={out ? 'external' : 'arrow'}
    >
      <path d="M2 8h12M9 3l5 5-5 5" />
    </svg>
  )
}
export const to = (m) => (m.orderNo ? '/studio?agent=' + m.orderNo : '/tool?id=' + m.id)
export const DELIVERABLE_LINKS = {
  '17': { href: 'http://127.0.0.1:4191/m?table=A03', label: '打开完整点单页' },
  '18': { href: 'http://127.0.0.1:4191/?tab=ledger', label: '打开完整记账台' },
  '21': { href: 'http://127.0.0.1:4191/?tab=members', label: '打开完整会员台' },
  '23': { href: 'http://127.0.0.1:3052/', label: '打开独立导览页' },
  '34': { href: 'http://127.0.0.1:4192/', label: '打开独立排班页' },
}
export function deliverableOf(m) {
  if (!m) return { href: '/studio', label: '打开完整页' }
  return DELIVERABLE_LINKS[m.orderNo] || { href: '/deliverable?agent=' + m.orderNo, label: '新页面打开' + (m.panel || '成品') }
}
export function goto(path) {
  if (path === location.pathname + location.search) return
  const stayingInStudio = location.pathname === '/studio' && path.startsWith('/studio')
  const move = () => {
    history.pushState(null, '', path)
    flushSync(() => window.dispatchEvent(new Event('popstate')))
    if (!stayingInStudio) scrollTo(0, 0)
  }
  if (!stayingInStudio && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    document.startViewTransition(move)
  else move()
}
export function Link({ m, children, ...props }) {
  return (
    <a
      {...props}
      href={to(m)}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return
        e.preventDefault()
        goto(to(m))
      }}
    >
      {children}
    </a>
  )
}
