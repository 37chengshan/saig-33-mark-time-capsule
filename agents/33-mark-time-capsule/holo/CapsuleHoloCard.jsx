import React, { useEffect, useRef, useState } from 'react'
import { createSarRenderer } from './sarRenderer.mjs'

const CAPSULE_LOOK = {
  cardWidth: 0.64,
  aspect: 1.38,
  charRect: [0, 0, 1, 1],
  glints: [
    [0.18, 0.14, 0.042, 0.2],
    [0.82, 0.16, 0.038, 0.6],
    [0.5, 0.22, 0.046, 0.85],
    [0.2, 0.76, 0.04, 0.4],
    [0.8, 0.78, 0.044, 0.75],
    [0.5, 0.86, 0.048, 0.95],
  ],
  motif: 1,
  lighting: 2,
  edgeBase: [0.58, 0.45, 0.23],
  edgeSpec: [1.0, 0.92, 0.68],
  metalTint: [1.0, 0.85, 0.48],
  aura: [0.95, 0.78, 0.4],
  sand1: [1.0, 0.88, 0.5],
  sand2: [0.94, 0.68, 0.3],
  studio: [0.95, 0.94, 0.92],
  astro: [0.5, 0.38],
  part1: [1.0, 0.96, 0.82],
  part2: [0.96, 0.8, 0.42],
  sequins: [
    [1.0, 0.9, 0.52],
    [0.98, 0.78, 0.36],
    [1.0, 0.97, 0.84],
    [1.0, 1.0, 1.0],
  ],
}

function make2d(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

function buildCapsuleTextures({ imgEl, artLabel, sealed, stampShort, sealRitual, unlockDate = '2036-01-01' }) {
  const unlockYear = String(unlockDate || '2036-01-01').slice(0, 4)
  const unlockDots = String(unlockDate || '2036-01-01').replace(/-/g, '.')
  const W = 512,
    H = 706
  const [bg, bx] = make2d(W, H)
  // 1. 背景层：武汉四景或用户本机纪念照（cover 裁切 + 柔和暖金暗角）
  const baseGrad = bx.createLinearGradient(0, 0, W, H)
  baseGrad.addColorStop(0, '#2c221b')
  baseGrad.addColorStop(1, '#1a1614')
  bx.fillStyle = baseGrad
  bx.fillRect(0, 0, W, H)

  if (imgEl && imgEl.naturalWidth > 0) {
    const ir = imgEl.naturalWidth / imgEl.naturalHeight
    const cr = W / H
    let dw = W,
      dh = H,
      dx = 0,
      dy = 0
    if (ir > cr) {
      dh = H
      dw = H * ir
      dx = (W - dw) * 0.5
    } else {
      dw = W
      dh = W / ir
      dy = (H - dh) * 0.5
    }
    bx.save()
    if (sealed) bx.globalAlpha = 0.88
    bx.drawImage(imgEl, dx, dy, dw, dh)
    bx.restore()
  }

  // 柔和四边暗角与底部微过渡，让 Banana 3 全出血艺术画占据 96% 画面
  const vignette = bx.createRadialGradient(W * 0.5, H * 0.44, W * 0.24, W * 0.5, H * 0.5, H * 0.68)
  vignette.addColorStop(0, 'rgba(18, 14, 10, 0)')
  vignette.addColorStop(0.76, 'rgba(18, 14, 10, 0.14)')
  vignette.addColorStop(1, 'rgba(14, 11, 8, 0.46)')
  bx.fillStyle = vignette
  bx.fillRect(0, 0, W, H)

  const bottomFade = bx.createLinearGradient(0, H * 0.72, 0, H)
  bottomFade.addColorStop(0, 'rgba(16, 12, 9, 0)')
  bottomFade.addColorStop(1, 'rgba(14, 11, 8, 0.72)')
  bx.fillStyle = bottomFade
  bx.fillRect(0, H * 0.72, W, H * 0.28)

  // 2. 前景极简博物馆级 1.5px 细烫金内框 + 法线高光贴图（移除厚重 10px 粗金框与四角菱形）
  const [fg, fx] = make2d(W, H)
  const [spec, sx] = make2d(W, H)
  sx.fillStyle = '#008080'
  sx.fillRect(0, 0, W, H)

  const foil = fx.createLinearGradient(0, 0, W, H)
  foil.addColorStop(0, '#fff2c6')
  foil.addColorStop(0.35, '#e6b85c')
  foil.addColorStop(0.7, '#fff6d6')
  foil.addColorStop(1, '#c59237')

  fx.strokeStyle = foil
  fx.lineWidth = 1.5
  fx.strokeRect(10, 10, W - 20, H - 20)

  sx.strokeStyle = '#dca898'
  sx.lineWidth = 2.5
  sx.strokeRect(10, 10, W - 20, H - 20)

  // 3. 中景极简纤细底部铭牌与朱砂烫金火漆章层 + 深度/全息遮罩贴图
  const [mid, mx] = make2d(W, H)
  const [map, px] = make2d(W / 2, H / 2)
  px.fillStyle = 'rgba(0, 0, 90, 0)'
  px.fillRect(0, 0, W / 2, H / 2)

  // 极简底部细铭牌（仅展示「致 {unlockYear} 年的我」+ 小巧日期）
  mx.fillStyle = 'rgba(18, 14, 11, 0.62)'
  mx.beginPath()
  mx.roundRect(24, H - 102, W - 48, 78, 10)
  mx.fill()
  mx.strokeStyle = 'rgba(243, 210, 133, 0.55)'
  mx.lineWidth = 1.2
  mx.stroke()

  mx.textAlign = 'center'
  mx.fillStyle = '#fff6dc'
  mx.font = '700 24px "Songti SC", "PingFang SC", serif'
  mx.fillText(`致 ${unlockYear} 年的我`, W / 2, H - 64)

  mx.fillStyle = '#e7c57a'
  mx.font = '500 12.5px ui-monospace, SFMono-Regular, -apple-system, "PingFang SC", sans-serif'
  mx.fillText(
    sealed ? `${unlockDots} 开启 · #${stampShort.slice(0, 8).toUpperCase()}` : `${unlockDots} · ${artLabel}`,
    W / 2,
    H - 38,
  )

  // 已封存时在卡面中央偏右烙下朱砂描金立体火漆印章
  if (sealed || sealRitual) {
    mx.save()
    mx.translate(W - 108, H - 232)
    mx.rotate(-0.11)
    // 外圈熔蜡不规则花边
    mx.fillStyle = '#7c2116'
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2
      const rr = 48 + (i % 2 === 0 ? 2.4 : -1.2)
      mx.beginPath()
      mx.arc(Math.cos(a) * 4.5, Math.sin(a) * 4.5, rr - 3.5, 0, Math.PI * 2)
      mx.fill()
    }
    const waxGrad = mx.createRadialGradient(-10, -10, 5, 0, 0, 50)
    waxGrad.addColorStop(0, '#c4412f')
    waxGrad.addColorStop(0.58, '#98271b')
    waxGrad.addColorStop(1, '#68170f')
    mx.fillStyle = waxGrad
    mx.beginPath()
    mx.arc(0, 0, 47, 0, Math.PI * 2)
    mx.fill()

    mx.strokeStyle = '#f8dc94'
    mx.lineWidth = 2.2
    mx.beginPath()
    mx.arc(0, 0, 39, 0, Math.PI * 2)
    mx.stroke()
    mx.lineWidth = 1
    mx.beginPath()
    mx.arc(0, 0, 34, 0, Math.PI * 2)
    mx.stroke()

    mx.fillStyle = '#fff1c2'
    mx.font = '700 25px "Songti SC", serif'
    mx.fillText('火漆', 0, 2)
    mx.font = '600 11px ui-monospace, monospace'
    mx.fillText(`SEAL ${unlockYear}`, 0, 21)
    mx.restore()
  }

  // 生成深度与阴影图（R=高度浮雕，B=流沙全息反射强度，A=投影）
  px.save()
  px.scale(0.5, 0.5)
  px.drawImage(mid, 0, 0)
  const imgData = px.getImageData(0, 0, W / 2, H / 2)
  const d = imgData.data
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3]
    if (a > 20) {
      d[i] = 220
      d[i + 1] = 0
      d[i + 2] = 240
      d[i + 3] = Math.min(205, Math.round(a * 0.74))
    } else {
      d[i] = 0
      d[i + 1] = 0
      d[i + 2] = 178
      d[i + 3] = 0
    }
  }
  px.putImageData(imgData, 0, 0)
  px.restore()

  return { bg, mid, fg, map, spec }
}

function WaxSealBadge({ imprinting, stampShort }) {
  return (
    <div
      className={'s33-wax-medallion' + (imprinting ? ' is-imprinting' : '')}
      role="status"
      aria-label={`火漆金章已封存，指纹 ${stampShort}`}
    >
      <span className="s33-wax-halo" aria-hidden="true" />
      <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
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
  sealed = false,
  stamp = '',
  ritualSeq = 0,
  unlockDate = '2036-01-01',
}) {
  const canvasRef = useRef(null)
  const rigRef = useRef(null)
  const rendererRef = useRef(null)
  const targetRef = useRef({ yaw: 6, pitch: -3, mx: 54, my: 38, angle: 132, active: false })
  const curRef = useRef({ yaw: 6, pitch: -3, vy: 0, vp: 0, mx: 54, my: 38, angle: 132 })
  const activeAnimRef = useRef(0)
  const ritualStartRef = useRef(0)
  const [webglOk, setWebglOk] = useState(true)
  const [loadedImg, setLoadedImg] = useState(null)
  const [imprinting, setImprinting] = useState(false)

  useEffect(() => {
    if (!artSrc) {
      setLoadedImg(null)
      return
    }
    let live = true
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => live && setLoadedImg(img)
    img.onerror = () => live && setLoadedImg(null)
    img.src = artSrc
    return () => {
      live = false
    }
  }, [artSrc])

  // 封存火漆烙印仪式触发（1.1s 克制落章脉冲）
  useEffect(() => {
    if (ritualSeq <= 0) return
    setImprinting(true)
    const t = setTimeout(() => setImprinting(false), 1150)
    return () => clearTimeout(t)
  }, [ritualSeq])

  // 初始化 WebGL1 亚克力流沙渲染器（严守真 WebGL1 sarShader.mjs）
  useEffect(() => {
    const el = canvasRef.current
    if (!el) return
    try {
      const r = createSarRenderer(el, CAPSULE_LOOK)
      rendererRef.current = r
      setWebglOk(true)
      return () => {
        cancelAnimationFrame(activeAnimRef.current)
        r.dispose()
        rendererRef.current = null
      }
    } catch {
      setWebglOk(false)
    }
  }, [])

  function syncRigCssVars(c, isHover) {
    const rig = rigRef.current
    if (!rig) return
    const tiltMag = Math.min(1, Math.hypot(c.yaw / 16, c.pitch / 11))
    const glareOpacity = (isHover ? 0.24 : 0.12) + tiltMag * 0.34
    rig.style.setProperty('--rx', `${(c.pitch * 0.48).toFixed(2)}deg`)
    rig.style.setProperty('--ry', `${(c.yaw * 0.48).toFixed(2)}deg`)
    rig.style.setProperty('--mx', `${c.mx.toFixed(1)}%`)
    rig.style.setProperty('--my', `${c.my.toFixed(1)}%`)
    rig.style.setProperty('--holo-a', `${c.angle.toFixed(1)}deg`)
    rig.style.setProperty('--glare-o', glareOpacity.toFixed(3))
    rig.style.setProperty('--sx', `${(-c.yaw * 0.7).toFixed(1)}px`)
    rig.style.setProperty('--sy', `${(16 - c.pitch * 0.65).toFixed(1)}px`)
  }

  function kickLoop() {
    const r = rendererRef.current
    const reduced =
      typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      syncRigCssVars(
        {
          yaw: targetRef.current.yaw,
          pitch: targetRef.current.pitch,
          mx: targetRef.current.mx,
          my: targetRef.current.my,
          angle: targetRef.current.angle,
        },
        targetRef.current.active,
      )
      if (r) {
        r.draw({
          time: 0.8,
          yaw: targetRef.current.yaw,
          pitch: targetRef.current.pitch,
          scale: 1,
          pattern: sealed ? 4 : 3,
          material: 1,
          bgMode: 2,
        })
      }
      return
    }
    if (activeAnimRef.current) return
    let last = performance.now()
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      let goalYaw = targetRef.current.yaw
      let goalPitch = targetRef.current.pitch
      let goalMx = targetRef.current.mx
      let goalMy = targetRef.current.my
      let goalAngle = targetRef.current.angle

      // 封存瞬间 920ms 火漆压印+烫金流光扫掠仪式
      if (ritualStartRef.current > 0) {
        const elapsed = (now - ritualStartRef.current) / 920
        if (elapsed < 1) {
          const decay = 1 - elapsed
          goalYaw += Math.sin(elapsed * Math.PI * 2) * 15 * decay
          goalPitch += Math.cos(elapsed * Math.PI * 1.5) * -7 * decay
          goalMx = 20 + elapsed * 66
          goalMy = 26 + elapsed * 48
          goalAngle = 110 + elapsed * 210
        } else {
          ritualStartRef.current = 0
        }
      }

      const c = curRef.current
      // ajju-tilt-card / prokhorov-3d-card 弹性阻尼参数（stiffness 220, damping 21）
      const k = 220,
        damp = 21
      c.vy += ((goalYaw - c.yaw) * k - c.vy * damp) * dt
      c.vp += ((goalPitch - c.pitch) * k - c.vp * damp) * dt
      c.yaw += c.vy * dt
      c.pitch += c.vp * dt
      const lerp = Math.min(1, dt * 14)
      c.mx += (goalMx - c.mx) * lerp
      c.my += (goalMy - c.my) * lerp
      // 最短角路径插值
      let da = ((goalAngle - c.angle + 540) % 360) - 180
      c.angle = (c.angle + da * lerp + 360) % 360

      syncRigCssVars(c, targetRef.current.active || ritualStartRef.current > 0)

      if (r) {
        const tiltMag = Math.min(1, Math.hypot(c.yaw / 18, c.pitch / 12))
        const speedMag = Math.min(0.4, Math.hypot(c.vy, c.vp) * 0.008)
        r.draw({
          time: now * 0.0012,
          yaw: c.yaw,
          pitch: c.pitch,
          gx: c.vy * 0.045,
          gy: c.vp * 0.045,
          pull: 0.16 + tiltMag * 0.34,
          pullX: (c.yaw / 18) * 0.032,
          pullY: (-c.pitch / 12) * 0.032,
          holo: (sealed ? 1.04 : 0.88) + tiltMag * 0.28,
          glint: 0.84 + tiltMag * 0.38,
          sand: 1.15 + speedMag,
          scale: 1,
          pattern: sealed ? 4 : 3,
          material: 1,
          bgMode: 2,
        })
      }

      const settled =
        ritualStartRef.current === 0 &&
        Math.abs(goalYaw - c.yaw) < 0.06 &&
        Math.abs(goalPitch - c.pitch) < 0.06 &&
        Math.abs(c.vy) < 0.12 &&
        Math.abs(c.vp) < 0.12 &&
        Math.abs(goalMx - c.mx) < 0.25 &&
        Math.abs(goalMy - c.my) < 0.25
      if (settled) {
        activeAnimRef.current = 0
      } else {
        activeAnimRef.current = requestAnimationFrame(frame)
      }
    }
    activeAnimRef.current = requestAnimationFrame(frame)
  }

  // 每次配图或封存状态更新时重绘离屏 5 层贴图并上传 GPU
  useEffect(() => {
    const r = rendererRef.current
    if (r) {
      const layers = buildCapsuleTextures({
        imgEl: loadedImg,
        artLabel: artLabel || '黄鹤楼暮光',
        sealed,
        stampShort: (stamp || 'MARK2036').slice(0, 12),
        sealRitual: ritualSeq > 0,
        unlockDate,
      })
      r.upload('u_bg', layers.bg)
      r.upload('u_mid', layers.mid)
      r.upload('u_fg', layers.fg)
      r.upload('u_map', layers.map)
      r.upload('u_spec', layers.spec)
    }
    if (ritualSeq > 0) {
      ritualStartRef.current = performance.now()
      // 封存瞬间赋予仪式感微倾定格姿态（随后在悬停移出时仍保持温润微倾）
      targetRef.current = { yaw: -4.6, pitch: 2.6, mx: 66, my: 62, angle: 156, active: false }
    }
    kickLoop()
  }, [loadedImg, artLabel, sealed, stamp, ritualSeq, unlockDate])

  function updateFromClientXY(el, clientX, clientY) {
    const box = el.getBoundingClientRect()
    const rx = Math.max(0, Math.min(1, (clientX - box.left) / Math.max(1, box.width)))
    const ry = Math.max(0, Math.min(1, (clientY - box.top) / Math.max(1, box.height)))
    const nx = rx * 2 - 1
    const ny = ry * 2 - 1
    // prokhorov-3d-card 0-360° 全息极角 + ajju-tilt-card ±16°/±11° 倾角
    const angle = (Math.atan2(ny, nx) * (180 / Math.PI) + 180) % 360
    targetRef.current = {
      yaw: Math.max(-18, Math.min(18, nx * 16)),
      pitch: Math.max(-12, Math.min(12, -ny * 11)),
      mx: rx * 100,
      my: ry * 100,
      angle,
      active: true,
    }
    kickLoop()
  }

  function onPointerMove(e) {
    updateFromClientXY(e.currentTarget, e.clientX, e.clientY)
  }

  function onTouchMove(e) {
    const t = e.touches?.[0]
    if (!t) return
    updateFromClientXY(e.currentTarget, t.clientX, t.clientY)
  }

  function onPointerLeave() {
    targetRef.current = sealed
      ? { yaw: -4.6, pitch: 2.6, mx: 66, my: 62, angle: 156, active: false }
      : { yaw: 6, pitch: -3, mx: 54, my: 38, angle: 132, active: false }
    kickLoop()
  }

  const stampShort = (stamp || 'MARK2036').slice(0, 12)

  if (!webglOk) {
    return (
      <div
        className={'s33-holo-stage' + (sealed ? ' is-sealed' : '')}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onTouchMove={onTouchMove}
        onTouchEnd={onPointerLeave}
      >
        <div ref={rigRef} className="s33-tilt-rig s33-fallback-rig">
          <div className="s33-fallback-card" role="img" aria-label={`时间胶囊纪念卡：${artLabel}`}>
            {artSrc && <img src={artSrc} alt={artLabel} />}
            <div className="s33-fallback-meta">
              <b>致 2036 年的我 · {artLabel}</b>
              <small>{sealed ? `已本机加密封存 · #${stamp.slice(0, 10)}` : '本人确认后本机封存'}</small>
            </div>
          </div>
          <span className="s33-holo-prism" aria-hidden="true" />
          <span className="s33-holo-glare" aria-hidden="true" />
          {sealed && <WaxSealBadge imprinting={imprinting} stampShort={stampShort} />}
        </div>
      </div>
    )
  }

  return (
    <div
      className={'s33-holo-stage' + (sealed ? ' is-sealed' : '') + (imprinting ? ' is-imprinting' : '')}
      onPointerDown={onPointerMove}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onPointerUp={onPointerLeave}
      onPointerCancel={onPointerLeave}
      onTouchMove={onTouchMove}
      onTouchEnd={onPointerLeave}
      aria-label={`3D 亚克力流沙烫金纪念卡（${artLabel}），移动鼠标或触摸滑动可查看动态全息光斑与倾角折射`}
    >
      <div ref={rigRef} className="s33-tilt-rig">
        <canvas ref={canvasRef} width={520} height={420} />
        <span className="s33-holo-prism" aria-hidden="true" />
        <span className="s33-holo-glare" aria-hidden="true" />
        {sealed && <WaxSealBadge imprinting={imprinting} stampShort={stampShort} />}
      </div>
      <small className="s33-holo-caption">
        轻移鼠标或手指体验 3D 倾角流光折射 · {sealed ? '朱砂描金火漆章已烙印锁存' : '配图预览仅留存本机内存'}
      </small>
    </div>
  )
}
