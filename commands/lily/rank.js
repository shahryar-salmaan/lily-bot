import { bar, group, level, nextLevel, num, page } from './_lib.mjs';

export default {
  name: 'rank', aliases: ['level'], about: 'Your level in this group', usage: 'rank [name]', where: 'group',
  async run(ctx) {
    const who = ctx.args[0] || ctx.quoted ? await ctx.person(ctx.args[0]) : ctx.from;
    if (!who) return ctx.reply('I can\'t find them in this group.');
    const all = group(ctx.store, ctx.chat.id).messages; const n = all[who.id] || 0; const l = level(n);
    const place = Object.values(all).filter((x) => x > n).length + 1;
    return ctx.reply(page(`🏅 ${who.name}\nLevel ${l} · number ${place} here`, bar((n - nextLevel(l - 1)) / (nextLevel(l) - nextLevel(l - 1))),
      `${num(n)} ${n === 1 ? 'message' : 'messages'}\n${nextLevel(l) - n} more to level ${l + 1}`));
  },
};
