// A reaction to the message of a giveaway is a ticket: one for each person, and none for the one who gives.
export default {
  on: 'reaction',
  run(ctx) {
    const all = ctx.store.get('giveaways', []); const x = all.find((g) => g.id === String(ctx.message?.id)); if (!x) return false;
    if (ctx.from.id !== x.by && !ctx.from.is_bot && ctx.emoji) { x.who[ctx.from.id] = ctx.from.name; ctx.store.set('giveaways', all); }
    return true;
  },
};
