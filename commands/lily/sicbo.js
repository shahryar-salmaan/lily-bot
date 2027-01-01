import { between, page, putIn, settle } from './_lib.mjs';

const SIDE = { big: 'big', b: 'big', small: 'small', s: 'small' };

export default {
  name: 'sicbo', about: 'Three dice: big or small?', usage: 'sicbo big 50 (small is 4 to 10, big is 11 to 17, three the same loses)', cooldown: 5,
  async run(ctx) {
    const side = SIDE[ctx.args[0]?.toLowerCase()];
    if (!side) return ctx.reply(`Like this:\n${ctx.config.prefix}${this.usage}`);
    const n = await putIn(ctx, ctx.args[1]); if (n === null) return undefined;
    const d = [between(1, 6), between(1, 6), between(1, 6)]; const all = d[0] + d[1] + d[2];
    const came = d.every((x) => x === d[0]) ? 'three the same' : all >= 11 ? 'big' : 'small';
    return ctx.reply(page(`🎲 ${d.join(' + ')} = ${all}\n${came[0].toUpperCase()}${came.slice(1)}!`, settle(ctx, n, came === side ? 2 : 0)));
  },
};
