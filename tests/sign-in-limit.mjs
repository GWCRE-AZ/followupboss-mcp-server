#!/usr/bin/env node
import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';
import { signInLimit } from '../lib/sign-in-limit.js';

let clock = 1_000_000;
const app = express();
app.use(express.urlencoded({ extended: false }));
app.use('/oauth/authorize', signInLimit({ perAddress: 3, overall: 5, windowMs: 60_000, now: () => clock }));
app.get('/oauth/authorize', (_req, res) => res.send('form'));
app.post('/oauth/authorize', (req, res) => res.redirect(req.body.password === 'right' ? 'https://client.example/cb?code=1' : '/oauth/authorize?err=Wrong'));
const server = app.listen(0, '127.0.0.1');
await once(server, 'listening');
const url = `http://127.0.0.1:${server.address().port}/oauth/authorize`;
const tryIt = async (password, address = '203.0.113.1') => (await fetch(url, {
  method: 'POST', redirect: 'manual', headers: { 'content-type': 'application/x-www-form-urlencoded', 'cf-connecting-ip': address },
  body: `password=${password}`
})).status;

assert.equal(await tryIt('wrong'), 302);
assert.equal(await tryIt('wrong'), 302);
assert.equal(await tryIt('right'), 302, 'a right password clears the count');
for (let i = 0; i < 3; i += 1) assert.equal(await tryIt('wrong'), 302);
assert.equal(await tryIt('right'), 429, 'three wrong passwords lock that address');
assert.equal((await fetch(url)).status, 200, 'the page itself still opens');
assert.equal(await tryIt('right', '203.0.113.2'), 429, 'and five in total lock everyone for a while');
clock += 61_000;
assert.equal(await tryIt('right'), 302, 'the lock ends by itself');
server.close();
console.log('sign-in-limit: per-address and overall limits passed');
process.exit(0);
