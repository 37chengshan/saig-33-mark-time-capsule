const encoder = new TextEncoder(),
  bytes = (n) => crypto.getRandomValues(new Uint8Array(n))

const id = 'mark-2036-v1'
export const DEFAULT_UNLOCK_DATE = '2036-01-01'

const encode = (b) => {
  const arr = new Uint8Array(b)
  let s = ''
  for (let i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i])
  return btoa(s)
}
const decode = (s) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0))
const hash = async (data) =>
  Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)), (x) =>
    x.toString(16).padStart(2, '0'),
  ).join('')

async function deriveAesKey(pass, salt) {
  const base = await crypto.subtle.importKey('raw', encoder.encode(pass), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export function parseUnlockAt(rawUnlockAt = DEFAULT_UNLOCK_DATE) {
  const s = String(rawUnlockAt || DEFAULT_UNLOCK_DATE).trim()
  const datePart = s.slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) throw Error('开启日期格式无效')
  const unlockIso = `${datePart}T00:00:00+08:00`
  const unlockTs = Date.parse(unlockIso)
  if (!Number.isFinite(unlockTs)) throw Error('开启日期格式无效')
  return { unlockDate: datePart, unlockIso, unlockTs }
}

export const unlock = Date.parse('2036-01-01T00:00:00+08:00')
const aadFor = (unlockAt) => encoder.encode(unlockAt ? `${id}|unlock:${unlockAt}` : id)
const params = (iv, unlockAt) => ({ name: 'AES-GCM', iv, additionalData: aadFor(unlockAt) })

export const WUHAN_ARTS = [
  { id: 'yellow-crane', label: '黄鹤楼暮光', intro: '蛇山之巅 · 登楼望长江千古落日', src: '/card-yellow-crane-tower-700.webp', accent: '#9a5b13' },
  { id: 'jianghanguan', label: '江汉关钟声', intro: '1924 汉口江滩 · 百年报时钟楼', src: '/card-jianghanguan-700.webp', accent: '#365880' },
  { id: 'river-bridge', label: '长江大桥晚风', intro: '1957 万里长江第一桥 · 龟蛇暮云', src: '/card-river-bridge-700.webp', accent: '#8b3a2b' },
  { id: 'east-lake', label: '东湖凌波门', intro: '珞珈山麓 · 栈桥晨光水天一色', src: '/card-east-lake-700.webp', accent: '#236c5e' },
  { id: 'bagong', label: '巴公房子秋光', intro: '1910 俄式红砖公寓 · 黎黄陂路历史街区', src: '/card-bagong-700.webp', accent: '#9d432f' },
]

export async function seal(pass, answers, meta = {}) {
  if (
    typeof pass !== 'string' ||
    pass.length < 8 ||
    !Array.isArray(answers) ||
    answers.length !== 3 ||
    answers.some((t) => !String(t || '').trim() || String(t).length > 1500)
  )
    throw Error('请写完三问并设置至少八位密码')

  const { unlockDate } = parseUnlockAt(meta.unlockAt || DEFAULT_UNLOCK_DATE)
  const salt = bytes(16),
    iv = bytes(12),
    aesKey = await deriveAesKey(pass, salt)

  const data = await crypto.subtle.encrypt(params(iv, unlockDate), aesKey, encoder.encode(JSON.stringify(answers)))
  const out = {
    id,
    unlockAt: unlockDate,
    s: encode(salt),
    v: encode(iv),
    d: encode(data),
    stamp: await hash(data),
    art: meta.art || 'yellow-crane',
    sealedAt: meta.sealedAt || new Date().toISOString().slice(0, 10),
  }

  // 若用户选择了本地纪念图片，同样使用 AES-256-GCM 独立随机 IV + unlockAt AAD 认证加密，明文绝不暴露在 JSON 中
  if (typeof meta.customImage === 'string' && meta.customImage.startsWith('data:image/')) {
    const ivImg = bytes(12)
    const imgCipher = await crypto.subtle.encrypt(params(ivImg, unlockDate), aesKey, encoder.encode(meta.customImage))
    out.ivImg = encode(ivImg)
    out.dImg = encode(imgCipher)
    out.imgStamp = await hash(imgCipher)
  }
  return out
}

export async function check(pack) {
  if (
    !pack ||
    pack.id !== id ||
    decode(pack.s).length !== 16 ||
    decode(pack.v).length !== 12 ||
    (await hash(decode(pack.d))) !== pack.stamp
  )
    throw Error('文件已损坏')

  let normalizedUnlock = undefined
  if (pack.unlockAt !== undefined) {
    normalizedUnlock = parseUnlockAt(pack.unlockAt).unlockDate
  }

  if (pack.dImg) {
    if (!pack.ivImg || decode(pack.ivImg).length !== 12 || (await hash(decode(pack.dImg))) !== pack.imgStamp)
      throw Error('配图密文已损坏')
  }
  return {
    id,
    ...(normalizedUnlock ? { unlockAt: normalizedUnlock } : {}),
    s: pack.s,
    v: pack.v,
    d: pack.d,
    stamp: pack.stamp,
    ...(pack.art ? { art: pack.art } : {}),
    ...(pack.sealedAt ? { sealedAt: pack.sealedAt } : {}),
    ...(pack.dImg ? { ivImg: pack.ivImg, dImg: pack.dImg, imgStamp: pack.imgStamp } : {}),
  }
}

// 保持与 test/manifests.mjs 100% 向后兼容：返回三段原话数组，同时支持自定义 unlockAt 与 AAD 防篡改
export async function unseal(pass, pack, now = Date.now()) {
  const targetTs = pack?.unlockAt ? parseUnlockAt(pack.unlockAt).unlockTs : unlock
  if (now < targetTs) throw Error('未到开启时间')
  await check(pack)
  const aesKey = await deriveAesKey(pass, decode(pack.s))
  return JSON.parse(
    new TextDecoder().decode(
      await crypto.subtle.decrypt(params(decode(pack.v), pack.unlockAt), aesKey, decode(pack.d)),
    ),
  )
}

export async function unsealFull(pass, pack, now = Date.now()) {
  const targetTs = pack?.unlockAt ? parseUnlockAt(pack.unlockAt).unlockTs : unlock
  if (now < targetTs) throw Error('未到开启时间')
  await check(pack)
  const aesKey = await deriveAesKey(pass, decode(pack.s))
  const answers = JSON.parse(
    new TextDecoder().decode(
      await crypto.subtle.decrypt(params(decode(pack.v), pack.unlockAt), aesKey, decode(pack.d)),
    ),
  )
  let customImage = ''
  if (pack.dImg && pack.ivImg) {
    customImage = new TextDecoder().decode(
      await crypto.subtle.decrypt(params(decode(pack.ivImg), pack.unlockAt), aesKey, decode(pack.dImg)),
    )
  }
  return { answers, art: pack.art || 'yellow-crane', customImage, unlockAt: pack.unlockAt || DEFAULT_UNLOCK_DATE }
}
