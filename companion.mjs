import { createDeliveryLedger } from './delivery.mjs';

export const seasideMessage = '我喜欢在海边听浪。';
export const weekendQuestion = '周末想出去走走，去哪儿好呢？';

export function createRole({ character, observe, send }) {
  const ledger = createDeliveryLedger(character.id, send);
  const state = { character, events: [], memories: [], history: [], deliveries: ledger.entries, activities: [] };
  const pending = [];
  let active = false;

  function record(origin, text) {
    const event = { id: state.events.length + 1, origin, text };
    state.events.push(event);
    return event;
  }

  function remember(event, kind) {
    state.memories.push({ kind, origin: event.origin, eventId: event.id, text: event.text });
  }

  function scriptedReply(event) {
    if (event.text === seasideMessage) {
      remember(event, 'user-statement');
      return '我也喜欢。浪一来一回，像大海在呼吸。';
    }
    const note = state.memories.find(memory => memory.kind === 'observation');
    if (event.text === weekendQuestion && note) {
      return `去海边听浪怎么样？我在手机上看到一条笔记，说${note.text}你猜，会不会有一朵像我？`;
    }
    return '我在听呢。';
  }

  function runTurn(work) {
    if (active) return 'deferred';
    active = true;
    try {
      return work();
    } finally {
      active = false;
    }
  }

  return {
    state,
    receive(text) {
      pending.push(record('user', text));
    },
    reply() {
      return runTurn(() => {
        const event = pending.shift();
        if (!event) return;
        state.history.push(event);
        const text = scriptedReply(event);
        const receipt = ledger.submit(event.id, text);
        if (receipt.status === 'accepted') state.history.push(record('companion', text));
        return receipt.status;
      });
    },
    heartbeat() {
      return runTurn(() => {
        if (pending.length) return 'deferred';
        const likesWaves = state.memories.some(memory => memory.kind === 'user-statement' && memory.text === seasideMessage);
        if (!likesWaves || !character.interests.includes('海边') || state.activities.length) return 'rest';
        const event = record('fictional-phone-note', observe());
        remember(event, 'observation');
        state.activities.push({ kind: 'browse', eventId: event.id });
        return 'browsed';
      });
    },
  };
}
