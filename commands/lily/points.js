import { MONEY, num, person } from './_lib.mjs';

export default {
  name: 'points', aliases: ['balance', 'bal', 'money'], about: 'How many points you or a friend have', usage: 'points [name]', where: 'chat',
  async run(ctx) {
    const who = ctx.args[0] || ctx.quoted ? await ctx.person(ctx.args[0]) : ctx.from;
    if (!who) return ctx.reply('I can\'t find them in this chat.');
    return ctx.reply(`${who.id === ctx.from.id ? 'You have' : `${who.name} has`} ${num(person(ctx.store, who.id).points)} ${MONEY}`);
  },
};
