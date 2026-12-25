import { createDeliveryLedger } from './delivery.mjs';

export const seasideMessage = '我喜欢在海边听浪。';
export const recentQuestion = '你最近看到什么好玩的了吗？';
export const weekendQuestion = '周末想出去走走，去哪儿好呢？';

// What a model would receive before a reply: facts, abilities and boundaries. No suggested wording.
export function createBriefing({ character, memories }, event) {
  const recall = kind => memories.filter(memory => memory.kind === kind).map(memory => memory.text);
  return {
    inReplyTo: event.id,
    identity: `${character.name}，${character.premise}${character.voice}`,
    message: { entry: event.entry, text: event.text },
    userStatements: recall('user-statement'),
    observations: recall('observation'),
    abilities: ['回复这条消息', '提起上面的记忆，或者不提'],
    boundaries: ['没有记录的经历，不能说成发生过', '分清哪些是用户说的，哪些是自己看到的'],
  };
}

export function createRole({ character, observe, send }) {
  const ledger = createDeliveryLedger(character.id, send);
  const state = { character, events: [], memories: [], history: [], briefings: [], deliveries: ledger.entries, activities: [] };
  const pending = [];
  let active = false;

  function record(origin, text, entry) {
    const event = { id: state.events.length + 1, origin, text };
    if (entry) event.entry = entry;
    state.events.push(event);
    return event;
  }

  function remember(event, kind) {
    state.memories.push({ kind, origin: event.origin, eventId: event.id, text: event.text });
  }

  // Stands in for the model and only uses what the briefing contains.
  function scriptedReply({ message, observations: [note] }) {
    if (message.text === seasideMessage) return '我也喜欢。浪一来一回，像大海在呼吸。';
    if (message.text === recentQuestion) {
      return note ? `我在手机上看到一条笔记，说${note}` : '还没有呢，最近没去逛过。你有想让我看的吗？';
    }
    if (message.text === weekendQuestion && note) {
      return `去海边听浪怎么样？我在手机上看到一条笔记，说${note}你猜，会不会有一朵像我？`;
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
    receive(entry, text) {
      pending.push(record('user', text, entry));
    },
    reply() {
      return runTurn(() => {
        const event = pending.shift();
        if (!event) return;
        state.history.push(event);
        const briefing = createBriefing(state, event);
        state.briefings.push(briefing);
        if (event.text === seasideMessage) remember(event, 'user-statement');
        const text = scriptedReply(briefing);
        const receipt = ledger.submit(event.id, text);
        if (receipt.status === 'accepted') state.history.push(record('companion', text, event.entry));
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
