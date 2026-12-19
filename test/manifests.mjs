import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { registry } from '../server/runtime.mjs'
test('独立包插件加载、技能、工具与画布完整 (#33)', () => {
  assert.equal(registry.size, 1)
  assert.equal(registry.has('33'), true)
  const { m, t, system } = registry.get('33')
  assert.ok(existsSync('agents/' + m.id + '/Canvas.jsx'))
  assert.ok(m.skills.length && m.tool && t.schema && system().length)
})
