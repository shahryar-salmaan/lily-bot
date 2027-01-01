import { MONEY, give, num, page, person } from './_lib.mjs';

export default {
  name: 'pay', about: 'Give some of your points to a friend', usage: 'pay name 50', where: 'group',
  async run(ctx) {
    const [name, much] = ctx.args.length > 1 ? ctx.args : [null, ctx.args[0]];
    const n = /^\d{1,9}$/.test(much || '') ? Number(much) : 0;
    const who = name || ctx.quoted ? await ctx.person(name) : null;
    if (!n || !who) return ctx.reply(`Like this:\n${ctx.config.prefix}${this.usage}`);
    if (who.id === ctx.from.id || who.is_bot) return ctx.reply('Pick a friend for that.');
    const mine = person(ctx.store, ctx.from.id).points;
    if (mine < n) return ctx.reply(`You have only ${num(mine)} ${MONEY}`);
    give(ctx.store, ctx.from.id, -n); give(ctx.store, who.id, n);
    return ctx.reply(page(`💐 ${ctx.from.name} gave ${who.name} ${num(n)} ${MONEY}`, `${who.name} has ${num(person(ctx.store, who.id).points)} ${MONEY} now`));
  },
};
