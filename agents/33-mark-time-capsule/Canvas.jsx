import React, { useState, useEffect, useRef } from 'react'
import { WUHAN_ARTS, DEFAULT_UNLOCK_DATE, parseUnlockAt, seal, check, unsealFull } from './crypto.mjs'
import { buildNfcCapsuleHtml } from './nfcPage.mjs'
import CapsuleHoloCard from './holo/CapsuleHoloCard.jsx'
import { KubaiIcon } from '../../src/KubaiIcon'
import './capsule.css'
import {useTaskProgress} from '../../src/TaskProgress'

const UNLOCK_PRESETS = [
  { year: '2027', date: '2027-01-01', label: '2027 元旦' },
  { year: '2030', date: '2030-01-01', label: '2030 元旦' },
  { year: '2036', date: '2036-01-01', label: '2036 十年' },
]

const PROMPT_THEMES = [
  {
    id: 'wuhan',
    label: '武汉今日瞬间',
    qs: [
      '今天在武汉有哪个很小的画面或声音，你怕十年后忘了？',
      '想把哪句不加修饰的大实话原样留给此刻的自己？',
      '2036 年元旦拆信那天，你希望自己还守着什么小习惯？',
    ],
  },
  {
    id: 'maker',
    label: '创业与作品',
    qs: [
      '眼下正在死磕的这件事里，哪一刻让你觉得值了？',
      '如果十年后的你回头看今天，最想提醒自己别丢掉什么？',
      '十年后你理想中普通的一天是怎么度过的？',
    ],
  },
  {
    id: 'family',
    label: '身边重要的人',
    qs: [
      '最近和家人或朋友在一起时，哪句随口说的话让你记到现在？',
      '有什么现在不好意思当面讲、想留到十年后再核对的心里话？',
      '2036 年再聚时，你希望带他们去哪里坐坐？',
    ],
  },
]

const DEMO_ANSWERS = [
  '2026年12月18日傍晚走过黎黄陂路，巴公房子红砖墙角飘着现烤蛋黄酥和手冲咖啡的香味，风有点凉，但心里特别踏实。',
  '别总等万事俱备才动手，哪怕今天只写好一个小工具、帮到一位摊主，也是实打实的脚印。',
  '希望2036年的我还在做喜欢的产品，眼睛没花，还能和老朋友们在江滩吹着晚风聊通宵。',
]

function saveFile(name, blob) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 20000)
}

function resizeLocalImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      const maxEdge = 360
      const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight))
      const w = Math.max(1, Math.round(img.naturalWidth * scale))
      const h = Math.max(1, Math.round(img.naturalHeight * scale))
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, w, h)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('无法读取所选图片'))
    }
    img.src = url
  })
}

export default function TimeCapsuleCanvas({ c, change, open }) {
  // 私密原话与本机自定义照片仅保存在组件运行态内存中，绝不落盘浏览器持久存储或上传服务端
  const [answers, setAnswers] = useState(['', '', ''])
  const [themeId, setThemeId] = useState('wuhan')
  const [customQ1, setCustomQ1] = useState('')
  const [unlockDate, setUnlockDate] = useState(DEFAULT_UNLOCK_DATE)
  const [artId, setArtId] = useState('yellow-crane')
  const [customImage, setCustomImage] = useState('')
  const [pass, setPass] = useState('')
  const [confirmVerbatim, setConfirmVerbatim] = useState(false)
  const [allowPublicCover, setAllowPublicCover] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [msgOk, setMsgOk] = useState(false)
  const [now, setNow] = useState(Date.now)
  const [sim2036, setSim2036] = useState(false)
  const [unsealedData, setUnsealedData] = useState(null)
  const [ritualSeq, setRitualSeq] = useState(0)
  const [elapsedSec, setElapsedSec] = useState(0)
  const startTsRef = useRef(Date.now())
  const q1InputRef = useRef(null)

  const pack = c.sealed
  useEffect(()=>{setConfirmVerbatim(false);setAllowPublicCover(false)},[unlockDate,artId,customImage])
  const activeUnlockDate = (() => {
    try {
      return parseUnlockAt(pack?.unlockAt || unlockDate).unlockDate
    } catch {
      return DEFAULT_UNLOCK_DATE
    }
  })()
  const activeUnlockYear = activeUnlockDate.slice(0, 4)
  const activeUnlockTs = parseUnlockAt(activeUnlockDate).unlockTs
  const effectiveNow = sim2036 ? activeUnlockTs + 1000 : now
  const leftSec = Math.max(0, Math.floor((activeUnlockTs - effectiveNow) / 1000))

  useEffect(() => {
    if (c.suggestedArt && WUHAN_ARTS.some((a) => a.id === c.suggestedArt) && !pack) {
      setArtId(c.suggestedArt)
    }
  }, [c.suggestedArt])

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth > 900) open?.()
    const t = setInterval(() => {
      setNow(Date.now())
      setElapsedSec(Math.floor((Date.now() - startTsRef.current) / 1000))
    }, 1000)
    return () => clearInterval(t)
  }, [])

  const activeTheme = PROMPT_THEMES.find((t) => t.id === themeId) || PROMPT_THEMES[0]
  const activeQuestions = [
    customQ1 || activeTheme.qs[0],
    activeTheme.qs[1],
    activeTheme.qs[2].replace(/2036/g, activeUnlockYear),
  ]
  const activeArtId = pack ? pack.art || 'yellow-crane' : artId
  const artMeta = WUHAN_ARTS.find((a) => a.id === activeArtId) || WUHAN_ARTS[0]
  const displayArtSrc =
    !pack && artId === 'custom' && customImage
      ? customImage
      : unsealedData?.customImage
        ? unsealedData.customImage
        : artMeta.src
  const displayArtLabel =
    (artId === 'custom' && !pack) || unsealedData?.customImage ? '本人本机纪念照片' : artMeta.label

  const [startTask,progress]=useTaskProgress()
  const busyRef=useRef(false)
  async function runAction(fn,label='核验胶囊') {
    if(busyRef.current)return
    busyRef.current=true
    const next=startTask(label)
    setBusy(true)
    setMsg('')
    setMsgOk(false)
    try {
      await fn();next()
    } catch (e) {
      next(true)
      setMsgOk(false)
      setMsg(e.name === 'OperationError' ? '开启密码不匹配或密文认证失败' : e.message)
    } finally {
      busyRef.current=false;setBusy(false)
    }
  }

  function fillDemoDraft() {
    setAnswers([...DEMO_ANSWERS])
    setConfirmVerbatim(false)
    setAllowPublicCover(false)
    setMsgOk(true)
    setMsg('示例已填入，请核对后再确认。')
  }

  async function handleLocalPhoto(e) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    await runAction(async () => {
      if (f.size > 10 * 1024 * 1024) throw Error('纪念图片请控制在 10 MB 以内')
      const dataUrl = await resizeLocalImage(f)
      setCustomImage(dataUrl)
      setArtId('custom')
      setMsgOk(true)
      setMsg('纪念照片已在本机内存完成缩略处理（0 字节上传服务器），封存时将随信件一同 AES-256-GCM 加密。')
    })
  }

  function exportPublicCoverCard() {
    if (!pack || !allowPublicCover) return
    const cv = document.createElement('canvas')
    cv.width = 640
    cv.height = 360
    const ctx = cv.getContext('2d')
    const g = ctx.createLinearGradient(0, 0, 640, 360)
    g.addColorStop(0, '#fdf6e7')
    g.addColorStop(1, '#f4efe4')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 640, 360)
    ctx.strokeStyle = '#8d6218'
    ctx.lineWidth = 3
    ctx.strokeRect(18, 18, 604, 324)
    ctx.fillStyle = '#18181b'
    ctx.font = '700 26px "Songti SC", "PingFang SC", serif'
    ctx.fillText('Mark 印时间胶囊 · 2036 吉尼斯挑战纪念封面', 42, 82)
    ctx.fillStyle = '#52525b'
    ctx.font = '500 15px -apple-system, "PingFang SC", sans-serif'
    ctx.fillText(`纪念画面：${artMeta.label} · 封存日期：${pack.sealedAt || '2026-12-18'}`, 42, 128)
    ctx.fillText('隐私状态：信件正文已在本机 AES-256-GCM 加密锁存，本卡不含任何私密文字', 42, 162)
    ctx.fillStyle = '#8d6218'
    ctx.font = '600 14px ui-monospace, monospace'
    ctx.fillText(`SHA-256 封存指纹：#${pack.stamp.slice(0, 32)}`, 42, 220)
    ctx.fillText(`约定开启时间：${activeUnlockDate} 00:00:00 (UTC+8)`, 42, 252)
    cv.toBlob((blob) => {
      if (blob) saveFile(`Mark印公开打卡封面-${pack.stamp.slice(0, 8)}.png`, blob)
    }, 'image/png')
  }

  const mins = String(Math.floor(Math.min(180, elapsedSec) / 60)).padStart(2, '0')
  const secs = String(Math.min(180, elapsedSec) % 60).padStart(2, '0')

  return (
    <div className={'page s33-root' + (pack ? ' is-packed' : ' is-writing')}>
      {/* 顶栏：隐私零留痕徽章 + 3 分钟慢聊沙漏提示 */}
      <div className="s33-topbar noPrint">
        <div className="s33-topbar-left">
          <span className="s33-title-wrap">
            <KubaiIcon name="sparkles" size={16} tone="amber" />
            <b>致 {activeUnlockYear} 年的我</b>
          </span>
          <span className="s33-pill is-priv">
            <KubaiIcon name="circle-check" size={12} tone="emerald" />
            仅本机
          </span>
          {!pack && (
            <span className="s33-pill hub-num">
              <KubaiIcon name="clock" size={12} tone="amber" />
              <span className="letter-meter" aria-hidden="true">{answers.map((v,i)=><i key={i} className={v.trim() ? 'written' : ''} />)}</span> {answers.filter(v=>v.trim()).length}/3 · {mins}:{secs}
            </span>
          )}
        </div>
        {!pack ? (
          <button type="button" className="s33-btn-line" onClick={fillDemoDraft}>
            试填示例
          </button>
        ) : (
          <button
            type="button"
            className="s33-btn-line"
            onClick={() => {
              setUnsealedData(null)
              setSim2036(false)
              setPass('')
              setMsg('')
              setConfirmVerbatim(false)
              setAllowPublicCover(false)
              setAnswers(['','',''])
              setCustomImage('')
              setElapsedSec(0)
              startTsRef.current=Date.now()
              change({ sealed: null })
            }}
          >
            新建另一枚胶囊
          </button>
        )}
      </div>

      {/* 纯画面 3D 全息闪卡舞台（卡面零压字，下方排印介绍） */}
      <CapsuleHoloCard
        artSrc={displayArtSrc}
        artLabel={displayArtLabel}
        artIntro={artMeta.intro || ''}
        sealed={Boolean(pack)}
        stamp={pack?.stamp || ''}
        ritualSeq={ritualSeq}
        unlockDate={activeUnlockDate}
      />

      {!pack ? (
        <>
          {/* 第一步：选一张配图（武汉五景 NB3 闪卡 + 本机照片） */}
          <section className="s33-box" aria-label="选择胶囊纪念配图">
            <div className="s33-sec-head">
              <span className="s33-sec-title">
                <KubaiIcon name="compass" size={15} tone="sky" />
                <b>选择画面</b>
              </span>
            </div>
            <div className="s33-arts s33-photo-picker" role="radiogroup" aria-label="武汉五景纪念画片">
              {WUHAN_ARTS.map((a, idx) => {
                const active = artId === a.id
                return (
                  <div
                    role="radio"
                    tabIndex={0}
                    aria-checked={active}
                    key={a.id}
                    style={{ '--card-tilt': (idx % 2 === 0 ? -1.6 : 1.4) + 'deg', '--art-accent': a.accent }}
                    className={'s33-art-card ' + (active ? 'is-active' : '')}
                    onClick={() => setArtId(a.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setArtId(a.id)
                      }
                    }}
                  >
                    <span className="s33-art-thumb">
                      <img src={a.src} alt={a.label} loading="lazy" />
                    </span>
                    <span className="s33-art-label">{a.label}</span>
                  </div>
                )
              })}
              <label className={'s33-art-card s33-art-upload ' + (artId === 'custom' ? 'is-active' : '')}>
                <span className="s33-art-thumb s33-art-thumb-upload">
                  {customImage ? (
                    <img src={customImage} alt="本机照片" />
                  ) : (
                    <KubaiIcon name="circle-plus" size={16} tone="amber" />
                  )}
                </span>
                <span className="s33-art-label">{customImage ? '本机照片' : '本机选图'}</span>
                <input hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={handleLocalPhoto} />
              </label>
            </div>
          </section>

          {/* 第二步：三问写信（保留用户原意，不改鸡汤） */}
          <section className="s33-box" data-patch-key="question" aria-label="三问写信编辑区">
            <div className="s33-sec-head">
              <span className="s33-sec-title">
                <KubaiIcon name="message-circle-heart" size={15} tone="coral" />
                <b>写给 {activeUnlockYear} 年的我</b>
              </span>
              <div style={{ display: 'flex', gap: 5 }}>
                {PROMPT_THEMES.map((t) => (
                  <button
                    type="button"
                    key={t.id}
                    className={'s33-chip ' + (themeId === t.id && !customQ1 ? 'is-active' : '')}
                    style={{ height: 24, fontSize: 11 }}
                    onClick={() => {
                      setThemeId(t.id)
                      setCustomQ1('')
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {c.question && (
              <div className="s33-evoke-bar" role="region" aria-label="对话唤醒的写信提示">
                <span>
                  <b className="s33-strong">灵感唤醒：</b>
                  {c.question}
                </span>
                <button
                  type="button"
                  className={'s33-chip ' + (customQ1 === c.question ? 'is-active' : '')}
                  style={{ height: 25, fontSize: 11 }}
                  onClick={() => {
                    setCustomQ1(c.question)
                    q1InputRef.current?.focus()
                  }}
                >
                  {customQ1 === c.question ? '✓ 已设为「问 1」标题' : '一键填入「问 1」标题'}
                </button>
              </div>
            )}

            {answers.map((val, i) => (
              <label key={i} className="field">
                <span className="s33-q-label">
                  问 {i + 1}：{activeQuestions[i]}
                </span>
                <textarea
                  ref={i === 0 ? q1InputRef : undefined}
                  rows={2}
                  disabled={busy}
                  value={val}
                  maxLength={1500}
                  placeholder="写下你的原话…"
                  onChange={(e) => { setConfirmVerbatim(false); setAnswers(answers.map((v, j) => (j === i ? e.target.value : v))) }}
                />
              </label>
            ))}
          </section>

          {/* 第三步：原话逐字核对 + 本人确认与公开边界双锁 */}
          <section className="s33-box" aria-label="原话核对与加密封存">
            <span className="s33-sec-title">
              <KubaiIcon name="award" size={15} tone="amber" />
              <b>核对与封存</b>
            </span>
            {answers.some((x) => x.trim()) && (
              <div className="s33-review-box">
                <small className="s33-review-head">封存前核对：</small>
                {answers.map((x, idx) => (
                  <div key={idx} className={x.trim() ? 's33-review-line' : 's33-review-empty'}>
                    [{idx + 1}] {x.trim() || '（尚未填写）'}
                  </div>
                ))}
              </div>
            )}

            <div className="field">
              <span>约定开启日期</span>
              <div className="s33-unlock-row" role="group" aria-label="约定开启时间选择">
                {UNLOCK_PRESETS.map((up) => (
                  <button
                    type="button"
                    key={up.year}
                    className={'s33-chip ' + (unlockDate === up.date ? 'is-active' : '')}
                    onClick={() => setUnlockDate(up.date)}
                  >
                    {up.label}
                  </button>
                ))}
                <input
                  type="date"
                  className="s33-date-in"
                  aria-label="自定义开启日期"
                  min="2026-12-19"
                  max="2099-12-31"
                  value={unlockDate}
                  onChange={(e) => {
                    if (e.target.value) setUnlockDate(e.target.value)
                  }}
                />
              </div>
            </div>

            <label className="field">
              <span>开启口令（至少 8 位 · 平台不存密码）</span>
              <input
                type="password"
                autoComplete="new-password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                placeholder="输入至少 8 位开启密码"
              />
            </label>

            <label className="s33-check-row">
              <input
                type="checkbox"
                checked={confirmVerbatim}
                onChange={(e) => setConfirmVerbatim(e.target.checked)}
              />
              <span>
                <b>本人确认封存：</b>确认以上为本人原话，仅在本机加密保存。
              </span>
            </label>

            <label className="s33-check-row">
              <input
                type="checkbox"
                checked={allowPublicCover}
                onChange={(e) => setAllowPublicCover(e.target.checked)}
              />
              <span>
                <b>公开纪念封面（可选）：</b>额外生成不含正文的图片封面。
              </span>
            </label>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 2 }}>
              <button
                type="button"
                className="s33-btn-accent"
                disabled={busy || !confirmVerbatim}
                onClick={() =>
                  runAction(async () => {
                    const sealedPack = await seal(pass, answers, {
                      art: artId === 'custom' ? 'yellow-crane' : artId,
                      customImage: artId === 'custom' ? customImage : '',
                      unlockAt: unlockDate,
                    })
                    change({ sealed: sealedPack })
                    setRitualSeq((n) => n + 1)
                    setConfirmVerbatim(false)
                    setAnswers(['', '', ''])
                    setCustomImage('')
                    setPass('')
                    setUnsealedData(null)
                    setMsgOk(true)
                    setMsg(`✓ 火漆烫金封存完成（约定 ${unlockDate} 开启）！内存明文已清空，可导出自包含 NFC 页面或演练验签。`)
                  },'加密封存')
                }
              >
                本人确认 · 加密封存 →
              </button>

              <label className="s33-btn-line" style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
                导入已有密文 (.json)
                <input
                  hidden
                  type="file"
                  accept=".json"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    e.target.value = ''
                    if (!f) return
                    runAction(async () => {
                      if (f.size > 512 * 1024) throw Error('密文文件超出大小限制')
                      const verified = await check(JSON.parse(await f.text()))
                      setConfirmVerbatim(false)
                      setAllowPublicCover(false)
                      setAnswers(['','',''])
                      setCustomImage('')
                      setPass('')
                      setSim2036(false)
                      change({ sealed: verified })
                      if (verified.unlockAt) setUnlockDate(verified.unlockAt)
                      setRitualSeq((n) => n + 1)
                      setUnsealedData(null)
                      setMsgOk(true)
                      setMsg('✓ 密文完整性 SHA-256 校验通过，已载入胶囊。')
                    })
                  }}
                />
              </label>
            </div>
          </section>
        </>
      ) : (
        <>
          {/* 火漆烙印完成态仪式凭证横条（克制典雅浅染底 + 1px 细描边） */}
          <div className="s33-wax-receipt" role="status" aria-live="polite">
            <div className="s33-wax-receipt-left">
              <span className="s33-wax-dot" aria-hidden="true" />
              <span>
                <b>火漆金章已封存</b> · 约定 {activeUnlockDate} 开启 · 内存明文已擦除
              </span>
            </div>
            <span className="s33-wax-cipher">端侧加密已锁定</span>
          </div>

          {/* 已封存态：NFC 页面导出 + 倒计时 + 演练拨盘验签 */}
          <section className="s33-box" aria-label="NFC写卡与密文导出">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <small className="s33-muted-block">
                  距离 {activeUnlockDate}（北京时间）开启
                </small>
                <div className="s33-countdown">
                  {leftSec > 0
                    ? `${Math.floor(leftSec / 86400)} 天 ${new Date((leftSec % 86400) * 1000).toISOString().slice(11, 19)}`
                    : sim2036
                      ? `${activeUnlockDate} 00:00 · 演练时钟已就绪`
                      : '已到开启时间'}
                </div>
              </div>
              <span className="s33-stamp">封存指纹 #{pack.stamp.slice(0, 10).toUpperCase()}</span>
            </div>

            <small className="s33-muted-copy">
              可导出离线页面。请备份文件并记牢口令。
            </small>

            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="s33-btn-accent"
                onClick={() => {
                  const html = buildNfcCapsuleHtml(pack)
                  saveFile(`mark-${activeUnlockYear}-capsule-${pack.stamp.slice(0, 8)}.html`, new Blob([html], { type: 'text/html;charset=utf-8' }))
                  setMsgOk(true)
                  setMsg('已导出可写 NFC 卡的自包含离线解密单页（.html），手机碰卡打开即可看到纪念卡与密码解锁框。')
                }}
              >
                下载可写 NFC 胶囊单页 (.html)
              </button>

              <button
                type="button"
                className="s33-btn-line"
                onClick={() =>
                  saveFile(`mark-${activeUnlockYear}-${pack.stamp.slice(0, 8)}.json`, new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' }))
                }
              >
                下载密文 (.json)
              </button>

              {typeof window !== 'undefined' && 'NDEFReader' in window ? (
                <button
                  type="button"
                  className="s33-btn-line"
                  disabled={busy}
                  onClick={() =>
                    runAction(async () => {
                      setMsg('请将 NTAG215/216 NFC 卡贴近手机背面感应区…')
                      const ndef = new window.NDEFReader()
                      await ndef.write(JSON.stringify(pack), { signal: AbortSignal.timeout(30000) })
                      setMsgOk(true)
                      setMsg('✓ 已收到设备硬件回执：成功写入 NFC 标签。')
                    })
                  }
                >
                  直接写入 NFC 标签
                </button>
              ) : (
                <span className="s33-pill s33-pill-muted">
                  下载 .html 即可写 NFC 卡
                </span>
              )}

              {allowPublicCover && (
                <button type="button" className="s33-btn-line" onClick={exportPublicCoverCard}>
                  导出无正文公开纪念封面 (.png)
                </button>
              )}
            </div>
          </section>

          {/* 评委现场验收利器：开启时间拨盘与防篡改验签台 */}
          <section className="s33-box" aria-label="开启时间拨盘与解密验签">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <b style={{ fontSize: 12.5 }}>{activeUnlockYear} 验签与拆封演练</b>
            </div>

            <div className="s33-seg" role="tablist" aria-label="选择校验时钟">
              <button
                type="button"
                role="tab"
                aria-selected={!sim2036}
                className={!sim2036 ? 'is-on' : ''}
                onClick={() => {
                  setSim2036(false)
                  setUnsealedData(null)
                  setMsg('')
                }}
              >
                真实设备时间（2026 锁定态）
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={sim2036}
                className={sim2036 ? 'is-on' : ''}
                onClick={() => {
                  setSim2036(true)
                  setMsgOk(true)
                  setMsg(`已拨至 ${activeUnlockDate} 00:00 演练时钟，输入你封存时设置的开启密码即可当场核验解密。`)
                }}
              >
                演练拨盘：拨至 {activeUnlockDate}
              </button>
            </div>

            <div className="fields">
              <input
                type="password"
                aria-label="输入开启密码验签"
                placeholder="输入封存时设置的开启密码"
                value={pass}
                onChange={(e) => {setUnsealedData(null);setPass(e.target.value)}}
              />
              <button
                type="button"
                className="s33-btn-accent"
                disabled={busy}
                onClick={() =>
                  runAction(async () => {
                    setUnsealedData(null)
                    const res = await unsealFull(pass, pack, effectiveNow)
                    setUnsealedData(res)
                    setMsgOk(true)
                    setMsg('✓ SHA-256 完整性与 AES-256-GCM 认证通过，三段原话已一字不差还原。')
                  })
                }
              >
                验签并拆封
              </button>
              <button
                type="button"
                className="s33-btn-line"
                disabled={busy}
                title="在不破坏原密文的前提下模拟篡改 1 字节密文测试防伪拦截"
                onClick={() =>
                  runAction(async () => {
                    const tampered = { ...pack, d: (pack.d[0] === 'A' ? 'B' : 'A') + pack.d.slice(1) }
                    if (!pass) throw new Error('请先输入你设置的开启密码')
                    await unsealFull(pass, tampered, activeUnlockTs + 1000)
                  })
                }
              >
                测试篡改 1 字节拦截
              </button>
            </div>

            {unsealedData && (
              <div className="s33-letter-out" aria-live="polite">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <b className="s33-letter-title">{activeUnlockYear} 拆封信笺</b>
                  <span className="s33-stamp">验签通过</span>
                </div>
                {unsealedData.answers.map((t, i) => (
                  <div key={i} className="s33-para">
                    <small className="s33-muted-block" style={{ marginBottom: 2 }}>第 {i + 1} 段原话：</small>
                    {t}
                  </div>
                ))}
                {unsealedData.customImage && (
                  <img
                    src={unsealedData.customImage}
                    alt="解密还原的纪念配图"
                    className="s33-unsealed-img"
                  />
                )}
              </div>
            )}
          </section>
        </>
      )}

      {progress}
      {msg && (
        <div role="status" className={'s33-status ' + (msgOk ? 'is-ok' : '')}>
          <KubaiIcon name={msgOk ? 'circle-check' : 'circle-alert'} size={14} tone={msgOk ? 'emerald' : 'amber'} />
          <span>{msg}</span>
        </div>
      )}
    </div>
  )
}
