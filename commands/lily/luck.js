import { between, page, putIn, settle } from './_lib.mjs';

export default {
  name: 'luck', about: 'Play points on a dice: 4, 5 or 6 doubles them', usage: 'luck 50', cooldown: 5,
  async run(ctx) {
    const n = await putIn(ctx, ctx.args[0]); if (n === null) return undefined;
    const d = between(1, 6);
    return ctx.reply(page(`🎲 A ${d}!`, settle(ctx, n, d >= 4 ? 2 : 0)));
  },
};
