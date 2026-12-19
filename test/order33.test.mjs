import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { seal, check, unseal, unsealFull, unlock, WUHAN_ARTS } from '../agents/33-mark-time-capsule/crypto.mjs'
import { buildNfcCapsuleHtml } from '../agents/33-mark-time-capsule/nfcPage.mjs'
import { SAR_SHADER_SRC } from '../agents/33-mark-time-capsule/holo/sarShader.mjs'
import { schema } from '../agents/33-mark-time-capsule/tools.ts'

test('#33 端侧 PBKDF2(60万次)+AES-256-GCM 封存、防提前拆封、防篡改与配图双加密', async () => {
  const answers = [
    '今天在黎黄陂路拐角看到夕阳照在红砖墙上，真好看咧！',
    '莫慌，慢慢走，每一步都算数。',
    '2036 年拆信的时候，希望我还在武汉做喜欢的事。',
  ]
  const fakePhoto = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAEBAQEBAQE='
  const pass = 'Wuhan2036!'

  await assert.rejects(seal('short', answers))
  await assert.rejects(seal(pass, ['只写了一句', '', '']))

  const pack = await seal(pass, answers, { art: 'jianghanguan', customImage: fakePhoto })
  const rawPack = JSON.stringify(pack)
  assert.ok(!rawPack.includes('黎黄陂路'), '密文包严禁泄露任何原话明文')
  assert.ok(!rawPack.includes('4AAQSkZJRg'), '自定义纪念配图也必须加密存储')

  await assert.rejects(unseal(pass, pack, unlock - 1), /未到开启时间/)
  await assert.rejects(unseal('WrongPass99!', pack, unlock))
  await assert.rejects(
    unseal(pass, { ...pack, d: (pack.d[0] === 'A' ? 'B' : 'A') + pack.d.slice(1) }, unlock),
    /文件已损坏/,
  )
  await assert.rejects(
    check({ ...pack, dImg: (pack.dImg[0] === 'A' ? 'B' : 'A') + pack.dImg.slice(1) }),
    /配图文件已损坏/,
  )

  // 向后兼容原 manifests.mjs 断言：unseal 直接返回三段原话数组
  const plainArr = await unseal(pass, pack, unlock)
  assert.deepEqual(plainArr, answers)

  const full = await unsealFull(pass, pack, unlock)
  assert.deepEqual(full.answers, answers)
  assert.equal(full.art, 'jianghanguan')
  assert.equal(full.customImage, fakePhoto)
})

test('#33 可写 NFC 卡自包含离线解密单页 HTML 零明文泄露与体积校验', async () => {
  const secretSentence = '这段悄悄话绝对不能出现在HTML明文里9981'
  const pack = await seal('CapsulePass88', [secretSentence, '第二句原话', '第三句原话'], { art: 'east-lake' })
  const html = buildNfcCapsuleHtml(pack)

  assert.ok(html.includes('<!doctype html>'))
  assert.ok(html.includes('PBKDF2') && html.includes('AES-GCM'))
  assert.ok(!html.includes(secretSentence), '导出的 NFC HTML 严禁包含任何信件明文')
  assert.ok(Buffer.byteLength(html, 'utf8') < 35 * 1024, '自包含 NFC 落地页应保持轻量 (<35KB)')
})

test('#33 MIT sar.glsl 字节一致性、武汉五景卡面、知识库与零落盘源码审计', () => {
  const glslDisk = readFileSync('agents/33-mark-time-capsule/holo/sar.glsl', 'utf8')
  const license = readFileSync('agents/33-mark-time-capsule/holo/HOLO_CARD_3D_LICENSE.txt', 'utf8')
  const canvasSrc = readFileSync('agents/33-mark-time-capsule/Canvas.jsx', 'utf8')
  const kb = JSON.parse(
    readFileSync('agents/33-mark-time-capsule/knowledge/time-capsule-guide.json', 'utf8'),
  )

  assert.equal(SAR_SHADER_SRC, glslDisk)
  assert.ok(license.includes('MIT License'))
  assert.equal(WUHAN_ARTS.length, 5)
  assert.ok(Array.isArray(kb) && kb.length >= 4)
  assert.ok(!canvasSrc.includes('localStorage.'), 'Canvas.jsx 严禁把未封存信件草稿写入 localStorage')
  assert.ok(!canvasSrc.includes("fetch('/api"), 'Canvas.jsx 严禁把私密信件发往后端接口')

  const parsed = schema.parse({ question: '今天最想留住哪个画面？', suggestedArt: 'river-bridge' })
  assert.equal(parsed.suggestedArt, 'river-bridge')
})

test('#33 自定义开启日期（2027-01-01）真实封存、提前拒开、到期验签还原与篡改 unlockAt AAD 硬拦截', async () => {
  const { parseUnlockAt } = await import('../agents/33-mark-time-capsule/crypto.mjs')
  const answers = ['给2027年的第一句', '坚持把小事做扎实', '明年元旦江滩见']
  const pass = 'Wuhan2027!'
  const pack2027 = await seal(pass, answers, { art: 'river-bridge', unlockAt: '2027-01-01' })
  assert.equal(pack2027.unlockAt, '2027-01-01')

  const { unlockTs: ts2027 } = parseUnlockAt('2027-01-01')
  await assert.rejects(unseal(pass, pack2027, ts2027 - 1000), /未到开启时间/)
  const restored = await unsealFull(pass, pack2027, ts2027 + 1000)
  assert.deepEqual(restored.answers, answers)
  assert.equal(restored.unlockAt, '2027-01-01')

  // 若攻击者篡改 JSON 中的 unlockAt 企图提前在 2020 年解封，AES-GCM AAD 认证必直接拒绝解密
  const tamperedUnlock = { ...pack2027, unlockAt: '2020-01-01' }
  await assert.rejects(unsealFull(pass, tamperedUnlock, Date.parse('2026-12-18T12:00:00+08:00')))

  const nfcHtml = buildNfcCapsuleHtml(pack2027)
  assert.ok(nfcHtml.includes('2027-01-01') && !nfcHtml.includes('给2027年的第一句'))
})
