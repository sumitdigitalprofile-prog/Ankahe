import assert from 'node:assert/strict'
import { test } from 'node:test'
import { escaped, pageSchema, postInput } from '../server/validation.ts'
import { groupLines } from '../src/lib/postcard.ts'

test('stanzas normalize CRLF and retain internal line breaks', () => {
  assert.deepEqual(groupLines('पहली पंक्ति\r\nदूसरी पंक्ति\r\n \r\nدل'), [['पहली पंक्ति', 'दूसरी पंक्ति'], ['دل']])
})

test('regex punctuation is literal and pagination rejects unsupported sizes', () => {
  assert.ok(new RegExp(escaped('A (B)?')).test('A (B)?'))
  assert.equal(new RegExp(escaped('A (B)?')).test('A B'), false)
  assert.deepEqual(pageSchema.parse({}), { page: 1, limit: 12 })
  assert.equal(pageSchema.safeParse({ page: '0', limit: '31' }).success, false)
})

test('poetry input keeps spacing and requires publication consent', () => {
  const draft = { title: '', content: 'पहली  पंक्ति\n\nآخری سطر', lang: 'hinglish', form: 'Poem', topic: 'Yaadein', postcard: false, original: true }
  assert.equal(postInput.parse(draft).content, draft.content)
  assert.equal(postInput.safeParse({ ...draft, original: false }).success, false)
})
