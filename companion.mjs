import { createDeliveryLedger } from './delivery.mjs';

export function createRole({ character, observe, send }) {
  const ledger = createDeliveryLedger(send);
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
        if (event.text === 'I collect paper maps.') remember(event, 'user-statement');
        const preference = state.memories.find(memory => memory.kind === 'user-statement');
        const observation = state.memories.find(memory => memory.kind === 'observation');
        const text = preference && observation
          ? `For your paper-map collection: ${observation.text}`
          : 'I’ll keep a corner of the drawer free for your maps.';
        const receipt = ledger.submit(event.id, text);
        if (receipt.status === 'accepted') state.history.push(record('companion', text));
        return receipt.status;
      });
    },
    heartbeat() {
      return runTurn(() => {
        if (pending.length) return 'deferred';
        if (state.activities.length || !character.interests.includes('imaginary islands')) return 'rest';
        const event = record('fictional-card', observe());
        remember(event, 'observation');
        state.activities.push({ kind: 'browse', eventId: event.id });
        return 'browsed';
      });
    },
  };
}
