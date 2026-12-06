import assert from 'node:assert/strict';
import test from 'node:test';
import { createCompanion, runDemo } from './demo.mjs';

test('conversation and simulated browsing share one character with attributed memories', () => {
  const state = runDemo();
  assert.equal(state.character.id, 'mallow-quill');
  assert.deepEqual(state.memories.map(({ kind, origin }) => [kind, origin]), [
    ['user-statement', 'user'], ['observation', 'simulated-phone'],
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
