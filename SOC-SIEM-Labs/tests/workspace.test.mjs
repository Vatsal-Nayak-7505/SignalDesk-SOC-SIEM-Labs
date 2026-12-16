import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../server/worker.mjs';
import { openDatabase } from '../scripts/database.mjs';

const origin = 'http://127.0.0.1:8787';
const state = {start:'2026-12-16', records:{}, activity:{}};
function setup(t) {
  const DB = openDatabase();
  t.after(() => DB.close());
  return (user, body, source = origin, type = 'application/json') => {
    const headers = {origin: source, 'content-type': type};
    if (user) headers['oai-authenticated-user-id'] = user;
    const request = new Request(origin + '/api/workspace', {
      headers, method: body ? 'PUT' : 'GET', body: JSON.stringify(body)
    });
    return worker.fetch(request, {DB});
  };
}

test('requires hosted identity and same-origin JSON writes', async t => {
  const call = setup(t);
  const input = {revision:0, state};
  assert.equal((await call()).status, 401);
  assert.equal((await call('a', input, 'https://example.test')).status, 403);
  assert.equal((await call('a', input, origin, 'text/plain')).status, 415);
});

test('saves progress and isolates users', async t => {
  const call = setup(t);
  assert.equal((await call('a', {state, revision:0})).status, 200);
  assert.deepEqual(await (await call('a')).json(), {user:'a', revision:1, state});
  assert.equal((await (await call('b')).json()).state, null);
});

test('stale tabs cannot overwrite newer revisions', async t => {
  const call = setup(t);
  await call('a', {state, revision:0});
  assert.equal((await call('a', {state, revision:0})).status, 409);
  const updated = {...state, records:{0:{done:true}}};
  assert.deepEqual(await (await call('a', {state:updated, revision:1})).json(), {revision:2});
  assert.equal((await call('a', {state, revision:1})).status, 409);
  assert.deepEqual((await (await call('a')).json()).state, updated);
});

test('rejects out-of-range cases and oversized payloads', async t => {
  const call = setup(t);
  assert.equal((await call('a', {revision:0, state:{...state, records:{28:{}}}})).status, 400);
  assert.equal((await call('a', {revision:0, state:{...state, note:'x'.repeat(900000)}})).status, 413);
});
