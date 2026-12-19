import test from 'node:test'
import assert from 'node:assert/strict'
import { clean, detectPrivate } from '../src/privacy.mjs'

test('清理嵌套留言中的邮箱，保留日期和原始输入', () => {
  const draft = { date: '2036-01-01', notes: ['联系 me@example.org', null] }
  assert.deepEqual(clean(draft), { date: '2036-01-01', notes: ['联系 [邮箱已隐藏]', null] })
  assert.equal(draft.notes[0], '联系 me@example.org')
})

test('全角数字和零宽字符不能遮住手机号', () => {
  assert.deepEqual(detectPrivate('１３８​００００１２３４'), { detected: true, scrubbed: '[电话已隐藏]' })
  assert.equal(detectPrivate('２０３６年见').detected, false)
})
