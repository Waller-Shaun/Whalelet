import assert from 'node:assert/strict';
import test from 'node:test';
import { createCompanion, runDemo } from './demo.mjs';
import { createRole } from './companion.mjs';
import { createDeliveryLedger } from './delivery.mjs';

test('conversation and simulated browsing share one character with attributed memories', () => {
  const state = runDemo();
  assert.equal(state.character.id, 'mallow-quill');
  assert.deepEqual(state.memories.map(({ kind, origin }) => [kind, origin]), [
    ['user-statement', 'user'], ['observation', 'fictional-card'],
  ]);
  for (const memory of state.memories) assert.equal(memory.text, state.events[memory.eventId - 1].text);
  assert.match(state.history.at(-1).text, /paper-map collection: The clockwork island/);
  assert.deepEqual(state.deliveries.map(({ status }) => status), ['accepted', 'accepted']);
});

test('an incoming message takes priority and completed browsing can be followed by rest', () => {
  const companion = createCompanion();
  companion.receive('I collect paper maps.');
  assert.equal(companion.heartbeat(), 'deferred');
  assert.equal(companion.state.activities.length, 0);
  companion.reply();
  assert.equal(companion.heartbeat(), 'browsed');
  assert.equal(companion.heartbeat(), 'rest');
  assert.equal(companion.state.activities.length, 1);
});

test('an unconfirmed reply leaves a receipt without adding a companion turn', () => {
  const companion = createCompanion({ acknowledge: false });
  companion.receive('I collect paper maps.');
  assert.equal(companion.reply(), 'unconfirmed');
  assert.deepEqual(companion.state.deliveries, [{ inReplyTo: 1, status: 'unconfirmed' }]);
  assert.deepEqual(companion.state.history.map(({ origin }) => origin), ['user']);
});

test('a reply and heartbeat wait for an active role turn to finish', () => {
  const role = createRole({
    character: createCompanion().state.character,
    observe: () => assert.fail('heartbeat should wait'),
    send: () => {
      assert.equal(role.reply(), 'deferred');
      assert.equal(role.heartbeat(), 'deferred');
      return true;
    },
  });
  role.receive('I collect paper maps.');
  assert.equal(role.reply(), 'accepted');
  assert.deepEqual(role.state.activities, []);
});

test('the ledger records an attempt and never submits it again while unconfirmed', () => {
  const sent = [];
  const ledger = createDeliveryLedger(text => {
    assert.deepEqual(ledger.entries, [{ inReplyTo: 'fictional-note', status: 'unconfirmed' }]);
    sent.push(text);
    return false;
  });
  const receipt = ledger.submit('fictional-note', 'A tide chart');
  assert.equal(receipt.status, 'unconfirmed');
  assert.equal(ledger.submit('fictional-note', 'A different chart'), receipt);
  assert.deepEqual(sent, ['A tide chart']);
});
