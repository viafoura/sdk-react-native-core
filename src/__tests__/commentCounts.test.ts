import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getCommentCounts, type NativeGetCommentCounts } from '../commentCounts';

function fakeNative(result: Record<string, number>) {
  const calls: [string[], string | null][] = [];
  const native: NativeGetCommentCounts = async (ids, sectionUUID) => {
    calls.push([ids, sectionUUID]);
    return result;
  };
  return { native, calls };
}

test('deduplicates ids before calling native', async () => {
  const { native, calls } = fakeNative({ a: 1, b: 2 });
  const counts = await getCommentCounts(native, ['a', 'b', 'a']);
  assert.deepEqual(calls, [[['a', 'b'], null]]);
  assert.deepEqual(counts, { a: 1, b: 2 });
});

test('forwards sectionUUID', async () => {
  const { native, calls } = fakeNative({ a: 3 });
  await getCommentCounts(native, ['a'], { sectionUUID: 'section-1' });
  assert.deepEqual(calls, [[['a'], 'section-1']]);
});

test('rejects blank ids without calling native', async () => {
  const { native, calls } = fakeNative({});
  await assert.rejects(getCommentCounts(native, ['a', '  ']), /Invalid Viafoura container id/);
  assert.equal(calls.length, 0);
});

test('returns an empty map for an empty list without calling native', async () => {
  const { native, calls } = fakeNative({});
  assert.deepEqual(await getCommentCounts(native, []), {});
  assert.equal(calls.length, 0);
});

test('fills ids missing from the native result with zero', async () => {
  const { native } = fakeNative({ a: 5 });
  assert.deepEqual(await getCommentCounts(native, ['a', 'b']), { a: 5, b: 0 });
});

test('does not read inherited properties for missing ids', async () => {
  const { native } = fakeNative({});
  const counts = await getCommentCounts(native, ['toString', 'constructor', '__proto__']);
  assert.equal(counts.toString, 0);
  assert.equal(counts.constructor, 0);
  assert.equal(Object.prototype.hasOwnProperty.call(counts, '__proto__'), true);
  assert.equal(counts['__proto__'], 0);
});
