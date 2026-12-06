import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const character = JSON.parse(readFileSync(new URL('./examples/mallow-quill.json', import.meta.url), 'utf8'));
const islandCard = 'The clockwork island has a pier that turns with the tide.';

export function createCompanion({ acknowledge = true } = {}) {
  const state = { character, events: [], memories: [], history: [], deliveries: [], activities: [] };
  const pending = [];
  const transport = { send: () => acknowledge };
  const phone = { browse: () => islandCard };

  function record(origin, text) {
    const event = { id: state.events.length + 1, origin, text };
    state.events.push(event);
    return event;
  }

  function remember(event, kind) {
    state.memories.push({ kind, origin: event.origin, eventId: event.id, text: event.text });
  }

  return {
    state,
    receive(text) {
      pending.push(record('user', text));
    },
    reply() {
      const event = pending.shift();
      if (!event) return;
      state.history.push(event);
      if (event.text === 'I collect paper maps.') remember(event, 'user-statement');
      const preference = state.memories.find(memory => memory.kind === 'user-statement');
      const observation = state.memories.find(memory => memory.kind === 'observation');
      const text = preference && observation
        ? `For your paper-map collection: ${observation.text}`
        : 'I’ll keep a corner of the drawer free for your maps.';
      const status = transport.send(text) ? 'accepted' : 'unconfirmed';
      state.deliveries.push({ inReplyTo: event.id, status });
      if (status === 'accepted') state.history.push(record('companion', text));
      return status;
    },
    heartbeat() {
      if (pending.length) return 'deferred';
      if (state.activities.length || !character.interests.includes('imaginary islands')) return 'rest';
      const event = record('simulated-phone', phone.browse());
      remember(event, 'observation');
      state.activities.push({ kind: 'browse', eventId: event.id });
      return 'browsed';
    },
  };
}

export function runDemo() {
  const companion = createCompanion();
  companion.receive('I collect paper maps.');
  companion.reply();
  companion.heartbeat();
  companion.receive('Did you find anything for the collection?');
  companion.reply();
  return companion.state;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const state = runDemo();
  console.log(state.character.name);
  for (const event of state.events) console.log(`[${event.origin}] ${event.text}`);
  for (const memory of state.memories) console.log(`Memory ${memory.kind} from ${memory.origin}, event ${memory.eventId}`);
  console.log(`Delivery ${state.deliveries.at(-1).status}`);
}
