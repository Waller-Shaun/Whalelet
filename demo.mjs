import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createRole } from './companion.mjs';

const character = JSON.parse(readFileSync(new URL('./examples/mallow-quill.json', import.meta.url), 'utf8'));
const islandCard = 'The clockwork island has a pier that turns with the tide.';

export function createCompanion({ acknowledge = true } = {}) {
  return createRole({
    character,
    observe: () => islandCard,
    send: () => acknowledge,
  });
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
