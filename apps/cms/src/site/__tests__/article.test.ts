import assert from 'node:assert/strict'
import { test } from 'node:test'
import { articleParts, cleanExcerpt, playerIn } from '../common'

test('by-line, italics and bold questions are set by the site, the words stay', () => {
  const r = articleParts('<p><em>In an exclusive interview, a founder shares how a company grows across Canada with care.</em></p><p><strong>Interview By SK Uddin</strong></p><p><strong>What came first?</strong></p><p>The idea.</p><p><strong>Next Steps</strong></p>')
  assert.equal(r.by, 'SK Uddin')
  assert.equal(r.interview, true)
  assert.ok(!/<em>|Interview By/.test(r.html))
  assert.ok(r.html.startsWith('<p class="lede">In an exclusive'))
  assert.ok(r.html.includes('<h3 class="q">What came first?</h3><p>The idea.</p><h3>Next Steps</h3>'))
})
test('the podcast player leaves the text', () => {
  const r = articleParts('<p>Hi</p><iframe src="https://player.simplecast.com/ab-12?dark=false" height="200"></iframe>')
  assert.equal(r.player, 'https://player.simplecast.com/ab-12')
  assert.ok(!r.html.includes('iframe'))
  assert.equal(playerIn('x https://player.simplecast.com/ab-12?a'), 'https://player.simplecast.com/ab-12')
})
test('a sentence that starts with By stays', () => {
  assert.equal(articleParts('<p>By Monday morning the shop was full.</p>').by, '')
  assert.equal(cleanExcerpt('By SK Uddin Black creativity'), 'Black creativity')
  assert.equal(cleanExcerpt('By working together'), 'By working together')
})
