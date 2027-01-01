import { page, pick, putIn, settle, won, wonText } from './_lib.mjs';

export default {
  name: 'flip', aliases: ['coinflip'], about: 'Heads or tails?', usage: 'flip heads (or play with points: flip heads 50)', cooldown: 4,
  async run(ctx) {
    const said = ctx.args[0]?.toLowerCase(); const called = ['heads', 'tails'].includes(said);
    const n = called && ctx.args[1] ? await putIn(ctx, ctx.args[1]) : 0;
    if (n === null) return undefined;
    const side = pick(['heads', 'tails']); const title = `🪙 ${side === 'heads' ? 'Heads' : 'Tails'}!`;
    if (!called) return ctx.reply(title);
    const right = side === said;
    return ctx.reply(page(title, n ? settle(ctx, n, right ? 2 : 0) : right ? `🎉 You were right!\n${wonText(won(ctx.store, ctx.from.id, 10))}` : 'Not this time.'));
  },
};
