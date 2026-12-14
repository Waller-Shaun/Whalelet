export function createDeliveryLedger(characterId, send) {
  const entries = [];
  return {
    entries,
    submit(inReplyTo, text) {
      const existing = entries.find(entry => entry.inReplyTo === inReplyTo);
      if (existing) return existing;

      const entry = { characterId, inReplyTo, status: 'unconfirmed' };
      entries.push(entry);
      if (send(text)) entry.status = 'accepted';
      return entry;
    },
  };
}
