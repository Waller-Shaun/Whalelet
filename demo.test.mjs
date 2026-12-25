import assert from 'node:assert/strict';
import test from 'node:test';
import { createCompanion, runDemo } from './demo.mjs';
import { createRole, recentQuestion, seasideMessage, weekendQuestion } from './companion.mjs';
import { createDeliveryLedger } from './delivery.mjs';

test('Xiaojing remembers what you said separately from what she read on the simulated phone', () => {
  const state = runDemo();
  assert.equal(state.character.id, 'xiaojing');
  assert.equal(state.character.name, '小鲸');
  assert.deepEqual(state.memories, [
    { kind: 'user-statement', origin: 'user', eventId: 1, text: '我喜欢在海边听浪。' },
    { kind: 'observation', origin: 'fictional-phone-note', eventId: 5, text: '退潮后，沙滩上的小水洼里能看见白云。' },
  ]);
  for (const { eventId, origin, text } of state.memories) {
    const event = state.events[eventId - 1];
    assert.deepEqual([event.origin, event.text], [origin, text]);
  }
  assert.deepEqual(state.activities, [{ kind: 'browse', eventId: 5 }]);
  assert.deepEqual(state.history.map(event => event.id), [1, 2, 3, 4, 6, 7]);
  assert.match(state.history.at(-1).text, /去海边听浪.*手机上看到一条笔记/);
  assert.ok(state.history.at(-1).text.includes(state.memories[1].text));
  assert.deepEqual(state.deliveries, [
    { characterId: 'xiaojing', inReplyTo: 1, status: 'accepted' },
    { characterId: 'xiaojing', inReplyTo: 3, status: 'accepted' },
    { characterId: 'xiaojing', inReplyTo: 6, status: 'accepted' },
  ]);
});

test('chat and desktop reach the same character with the same memories', () => {
  const state = runDemo();
  assert.deepEqual(state.history.map(event => event.entry), ['chat', 'chat', 'chat', 'chat', 'desktop', 'desktop']);
  const desktop = state.briefings.at(-1);
  assert.equal(desktop.message.entry, 'desktop');
  assert.equal(desktop.identity, state.briefings[0].identity);
  assert.deepEqual(desktop.userStatements, [seasideMessage]);
  assert.deepEqual(desktop.observations, [state.memories[1].text]);
});

test('the answer about recent finds follows the record before and after browsing', () => {
  const companion = createCompanion();
  const ask = entry => {
    companion.receive(entry, recentQuestion);
    companion.reply();
    return companion.state.history.at(-1).text;
  };
  companion.receive('chat', seasideMessage);
  companion.reply();
  assert.match(ask('chat'), /还没有呢/);
  assert.deepEqual(companion.state.briefings.at(-1).observations, []);
  companion.heartbeat();
  const note = companion.state.memories.at(-1).text;
  assert.ok(ask('desktop').includes(note));
  assert.deepEqual(companion.state.briefings.at(-1).observations, [note]);
});

test('a briefing holds facts, abilities and boundaries without the reply itself', () => {
  const state = runDemo();
  const replies = state.history.filter(event => event.origin === 'companion');
  state.briefings.forEach((briefing, index) => {
    assert.ok(briefing.abilities.length && briefing.boundaries.length);
    assert.ok(!JSON.stringify(briefing).includes(replies[index].text));
  });
});

test('an incoming message takes priority and completed browsing can be followed by rest', () => {
  const companion = createCompanion();
  assert.equal(companion.heartbeat(), 'rest');
  companion.receive('chat', seasideMessage);
  assert.equal(companion.heartbeat(), 'deferred');
  assert.equal(companion.state.activities.length, 0);
  companion.reply();
  assert.equal(companion.heartbeat(), 'browsed');
  assert.equal(companion.heartbeat(), 'rest');
  assert.equal(companion.state.activities.length, 1);
  assert.equal(companion.state.deliveries.length, 1);
});

test('the note only comes up after browsing and on a related question', () => {
  const companion = createCompanion();
  companion.receive('chat', seasideMessage);
  companion.reply();
  companion.receive('chat', weekendQuestion);
  companion.reply();
  assert.doesNotMatch(companion.state.history.at(-1).text, /笔记/);
  companion.heartbeat();
  companion.receive('chat', '我刚听了一首歌。');
  companion.reply();
  assert.doesNotMatch(companion.state.history.at(-1).text, /笔记/);
  companion.receive('chat', weekendQuestion);
  companion.reply();
  assert.match(companion.state.history.at(-1).text, /笔记/);
});

test('an unconfirmed reply leaves a receipt without adding a companion turn', () => {
  const companion = createCompanion({ acknowledge: false });
  companion.receive('chat', seasideMessage);
  assert.equal(companion.reply(), 'unconfirmed');
  assert.deepEqual(companion.state.deliveries, [{ characterId: 'xiaojing', inReplyTo: 1, status: 'unconfirmed' }]);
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
  role.receive('chat', seasideMessage);
  assert.equal(role.reply(), 'accepted');
  assert.deepEqual(role.state.activities, []);
});

test('the ledger records an attempt and never submits it again while unconfirmed', () => {
  const sent = [];
  const ledger = createDeliveryLedger('xiaojing', text => {
    assert.deepEqual(ledger.entries, [{ characterId: 'xiaojing', inReplyTo: 1, status: 'unconfirmed' }]);
    sent.push(text);
    return false;
  });
  const receipt = ledger.submit(1, '一起去听浪吧。');
  assert.equal(receipt.status, 'unconfirmed');
  assert.equal(ledger.submit(1, '再去看云。'), receipt);
  assert.deepEqual(sent, ['一起去听浪吧。']);
});
