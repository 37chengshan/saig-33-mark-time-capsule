import React, { useEffect, useRef, useState } from 'react'
import './holoCard.css'

const FOIL_MODES = [
  { id: 'holo', label: '镭射' },
  { id: 'prism', label: '棱镜' },
  { id: 'gold', label: '烫金' },
  { id: 'cosmos', label: '星云' },
  { id: 'aurora', label: '极光' },
]

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

function WaxSealBadge({ imprinting, stampShort }) {
  return (
    <div
      className={'s33-wax-medallion' + (imprinting ? ' is-imprinting' : '')}
      role="status"
      aria-label={`火漆金章已封存，指纹 ${stampShort}`}
    >
      <span className="s33-wax-halo" aria-hidden="true" />
      <svg width="32" height="32" viewBox="0 0 36 36" aria-hidden="true">
        <defs>
          <radialGradient id="s33WaxFill" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ca4432" />
            <stop offset="60%" stopColor="#992519" />
            <stop offset="100%" stopColor="#6c170f" />
          </radialGradient>
        </defs>
        <circle cx="18" cy="18" r="16.5" fill="url(#s33WaxFill)" stroke="#f5d58a" strokeWidth="1.2" />
        <circle
          cx="18"
          cy="18"
          r="12.8"
          fill="none"
          stroke="rgba(255, 240, 194, 0.75)"
          strokeWidth="0.9"
          strokeDasharray="2.2 1.4"
        />
        <text
          x="18"
          y="19"
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#fff3c9"
          fontSize="11"
          fontWeight="700"
          fontFamily='"Songti SC", "STSong", serif'
        >
          封
        </text>
        <path d="M13 25.2h10" stroke="#f4d488" strokeWidth="0.9" strokeLinecap="round" />
      </svg>
      <span className="s33-wax-meta">
        <b>火漆已烙印</b>
        <small>#{stampShort.slice(0, 8).toUpperCase()}</small>
      </span>
    </div>
  )
}

export default function CapsuleHoloCard({
  artSrc,
  artLabel,
  sealed,
  stamp = '',
  ritualSeq = 0,
  unlockDate = '2036-01-01',
}) {
  const cardRef = useRef(null)
  const [effect, setEffect] = useState('holo')
  const [flipped, setFlipped] = useState(false)
  const [interacting, setInteracting] = useState(false)
  const [imprinting, setImprinting] = useState(false)

  const stateRef = useRef({
    px: 64,
    py: 34,
    tx: 64,
    ty: 34,
    rx: 5.5,
    ry: -4.2,
    trx: 5.5,
    try: -4.2,
    hover: false,
    dragging: false,
    moved: false,
    downX: 0,
    downY: 0,
  })

  useEffect(() => {
    if (!ritualSeq) return
    setImprinting(true)
    const t = setTimeout(() => setImprinting(false), 1100)
    return () => clearTimeout(t)
  }, [ritualSeq])

  // Spring-damped tilt + subtle idle showcase light sweep (kongyo2/cards-css optics)
  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    let raf = 0
    const start = performance.now()

    const applyCssVars = (el, px, py, rx, ry, active) => {
      const dx = (px - 50) / 50
      const dy = (py - 50) / 50
      const dist = clamp(Math.hypot(dx, dy), 0, 1)
      const bgX = 37 + (px / 100) * 26
      const bgY = 33 + (py / 100) * 34
      el.style.setProperty('--pointer-x', `${px.toFixed(2)}%`)
      el.style.setProperty('--pointer-y', `${py.toFixed(2)}%`)
      el.style.setProperty('--background-x', `${bgX.toFixed(2)}%`)
      el.style.setProperty('--background-y', `${bgY.toFixed(2)}%`)
      el.style.setProperty('--pointer-from-left', (px / 100).toFixed(3))
      el.style.setProperty('--pointer-from-top', (py / 100).toFixed(3))
      el.style.setProperty('--pointer-from-center', dist.toFixed(3))
      el.style.setProperty('--pointer-dx', dx.toFixed(3))
      el.style.setProperty('--pointer-dy', dy.toFixed(3))
      el.style.setProperty('--rotate-x', `${rx.toFixed(2)}deg`)
      el.style.setProperty('--rotate-y', `${ry.toFixed(2)}deg`)
      el.style.setProperty('--tilt-x', rx.toFixed(2))
      el.style.setProperty('--tilt-y', ry.toFixed(2))
      el.style.setProperty('--card-opacity', active ? '1' : '0.84')
    }

    const tick = (now) => {
      const s = stateRef.current
      const el = cardRef.current
      if (el) {
        if (!s.hover && !s.dragging) {
          if (reduced) {
            s.tx = 64
            s.ty = 34
            s.trx = 4
            s.try = -3
          } else {
            const t = (now - start) * 0.00085
            s.tx = 50 + Math.sin(t * 1.15) * 26
            s.ty = 46 + Math.cos(t * 0.85) * 20
            s.trx = Math.sin(t * 1.15) * 6.5
            s.try = -Math.cos(t * 0.85) * 5.0
          }
        }
        const k = s.hover || s.dragging ? 0.16 : 0.08
        s.px += (s.tx - s.px) * k
        s.py += (s.ty - s.py) * k
        s.rx += (s.trx - s.rx) * k
        s.ry += (s.try - s.ry) * k
        applyCssVars(el, s.px, s.py, s.rx, s.ry, s.hover || s.dragging)
      }
      if (!reduced) raf = requestAnimationFrame(tick)
    }

    if (reduced && cardRef.current) {
      applyCssVars(cardRef.current, 64, 34, 4, -3, false)
    } else {
      raf = requestAnimationFrame(tick)
    }
    return () => cancelAnimationFrame(raf)
  }, [])

  const updatePointer = (e) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = clamp(((e.clientX - rect.left) / rect.width) * 100, 0, 100)
    const py = clamp(((e.clientY - rect.top) / rect.height) * 100, 0, 100)
    const s = stateRef.current
    s.tx = px
    s.ty = py
    // Exact pokemon-cards-css / cards-css tilt sign mapping
    s.trx = -((px - 50) / 3.1)
    s.try = (py - 50) / 3.4
  }

  const unlockYear = String(unlockDate || '2036-01-01').slice(0, 4)
  const unlockDots = String(unlockDate || '2036-01-01').replace(/-/g, '.')
  const stampShort = (stamp || 'MARK2036').slice(0, 10).toUpperCase()

  return (
    <div
      className={
        's33-holo-stage' +
        (sealed ? ' is-sealed' : '') +
        (imprinting ? ' is-imprinting' : '')
      }
    >
      <div className="s33-holo-scene">
        <div
          ref={cardRef}
          className={
            'holo-card' +
            (interacting ? ' is-interacting' : '') +
            ' is-flipping'
          }
          data-effect={effect}
          style={{ '--flip-y': flipped ? '180deg' : '0deg' }}
          role="button"
          tabIndex={0}
          aria-label={`Mark 印 3D 全息闪卡：${artLabel}，点击翻转查看背面`}
          onPointerEnter={(e) => {
            stateRef.current.hover = true
            setInteracting(true)
            updatePointer(e)
          }}
          onPointerMove={(e) => {
            const s = stateRef.current
            if (s.dragging && Math.hypot(e.clientX - s.downX, e.clientY - s.downY) > 8) {
              s.moved = true
            }
            updatePointer(e)
          }}
          onPointerDown={(e) => {
            const s = stateRef.current
            s.dragging = true
            s.moved = false
            s.downX = e.clientX
            s.downY = e.clientY
            setInteracting(true)
            updatePointer(e)
          }}
          onPointerUp={() => {
            const s = stateRef.current
            if (s.dragging && !s.moved) setFlipped((v) => !v)
            s.dragging = false
          }}
          onPointerLeave={() => {
            stateRef.current.hover = false
            stateRef.current.dragging = false
            setInteracting(false)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              setFlipped((v) => !v)
            }
          }}
        >
          <div className="holo-card__rotator">
            {/* FRONT FACE */}
            <div className="holo-card__face holo-card__front">
              <img className="holo-card__image" src={artSrc} alt={artLabel} draggable={false} />
              <div className="holo-card__vignette" />
              <div className="holo-card__foil-rim" />
              <div className="holo-card__shine" />
              <div className="holo-card__glare" />

              <div className="holo-card__top-bar">
                <span className="holo-card__badge">
                  <span className="holo-card__badge-dot" aria-hidden="true" />
                  MARK 印
                </span>
                <span className="holo-card__badge">{unlockYear}</span>
              </div>

              <div className="holo-card__plate">
                <b>致 {unlockYear} 年的我</b>
                <small>
                  {sealed ? `${unlockDots} · #${stampShort.slice(0, 8)}` : `${unlockDots} · ${artLabel}`}
                </small>
              </div>

              {sealed && <WaxSealBadge imprinting={imprinting} stampShort={stampShort} />}
            </div>

            {/* BACK FACE */}
            <div className="holo-card__face holo-card__back">
              <div className="holo-card__shine" />
              <div className="holo-card__glare" />
              <div className="holo-back__frame">
                <span className="holo-back__kicker">MARK · WUHAN CAPSULE</span>
                <div className="holo-back__emblem">{sealed ? '封' : '印'}</div>
                <div className="holo-back__meta">
                  <b>{artLabel}</b>
                  <code>{unlockDots} 开启 · #{stampShort.slice(0, 8)}</code>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 开源工艺材质切换 + 翻面按钮 */}
      <div className="s33-foil-bar" role="group" aria-label="全息闪卡工艺切换">
        {FOIL_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className={'s33-foil-pill' + (effect === m.id ? ' is-on' : '')}
            onClick={() => setEffect(m.id)}
          >
            {m.label}
          </button>
        ))}
        <button
          type="button"
          className={'s33-foil-pill' + (flipped ? ' is-on' : '')}
          onClick={() => setFlipped((v) => !v)}
        >
          {flipped ? '看正面' : '翻面'}
        </button>
      </div>
    </div>
  )
}
