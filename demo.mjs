import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createRole, recentQuestion, seasideMessage, weekendQuestion } from './companion.mjs';

const character = JSON.parse(readFileSync(new URL('./examples/xiaojing.json', import.meta.url), 'utf8'));
const phoneNote = '退潮后，沙滩上的小水洼里能看见白云。';
const entryLabels = { chat: '聊天窗口', desktop: '桌面' };

export function createCompanion({ acknowledge = true } = {}) {
  return createRole({
    character,
    observe: () => phoneNote,
    send: () => acknowledge,
  });
}

export function runDemo() {
  const companion = createCompanion();
  companion.receive('chat', seasideMessage);
  companion.reply();
  companion.receive('chat', recentQuestion);
  companion.reply();
  companion.heartbeat();
  companion.receive('desktop', weekendQuestion);
  companion.reply();
  return companion.state;
}

function printBriefing({ inReplyTo, identity, message, userStatements, observations, abilities, boundaries }) {
  console.log(`\n[回复 #${inReplyTo} 之前]`);
  console.log(`  身份：${identity}`);
  console.log(`  来信：${entryLabels[message.entry]}，「${message.text}」`);
  console.log(`  用户说过：${userStatements.join(' ') || '没有记录'}`);
  console.log(`  最近看到：${observations.join(' ') || '没有记录'}`);
  console.log(`  可以做：${abilities.join('；')}`);
  console.log(`  边界：${boundaries.join('；')}`);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const state = runDemo();
  const labels = { user: '你', companion: state.character.name, 'fictional-phone-note': '空闲心跳 · 模拟手机笔记' };
  for (const event of state.events) {
    const entry = event.entry ? `${entryLabels[event.entry]} · ` : '';
    console.log(`[#${event.id} ${entry}${labels[event.origin]}] ${event.text}`);
  }
  console.log();
  for (const memory of state.memories) {
    const source = memory.origin === 'user' ? '你说的' : `${state.character.name}在笔记里看到的`;
    console.log(`[记忆 #${memory.eventId} · ${source}] ${memory.text}`);
  }
  for (const receipt of state.deliveries) {
    console.log(`[模拟发送回执 · ${receipt.characterId} 回复 #${receipt.inReplyTo}] ${receipt.status}`);
  }
  console.log('\n如果接上模型，心跳前后两次回复会分别拿到这些材料：');
  state.briefings.slice(-2).forEach(printBriefing);
}
