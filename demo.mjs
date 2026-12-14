import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createRole, seasideMessage, weekendQuestion } from './companion.mjs';

const character = JSON.parse(readFileSync(new URL('./examples/xiaojing.json', import.meta.url), 'utf8'));
const phoneNote = '退潮后，沙滩上的小水洼里能看见白云。';

export function createCompanion({ acknowledge = true } = {}) {
  return createRole({
    character,
    observe: () => phoneNote,
    send: () => acknowledge,
  });
}

export function runDemo() {
  const companion = createCompanion();
  companion.receive(seasideMessage);
  companion.reply();
  companion.heartbeat();
  companion.receive(weekendQuestion);
  companion.reply();
  return companion.state;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const state = runDemo();
  const labels = { user: '你', companion: state.character.name, 'fictional-phone-note': '空闲心跳 · 模拟手机笔记' };
  for (const event of state.events) console.log(`[#${event.id} ${labels[event.origin]}] ${event.text}`);
  for (const memory of state.memories) {
    const source = memory.origin === 'user' ? '你说的' : `${state.character.name}在笔记里看到的`;
    console.log(`[记忆 #${memory.eventId} · ${source}] ${memory.text}`);
  }
  for (const receipt of state.deliveries) {
    console.log(`[模拟发送回执 · ${receipt.characterId} 回复 #${receipt.inReplyTo}] ${receipt.status}`);
  }
}
