export default {
  name: 'unsend', about: 'Take back a message of mine', usage: 'unsend (as an answer to my message)', who: 'group admin', where: 'group',
  async run(ctx) {
    if (!ctx.quoted?.id || !ctx.quoted.mine) return ctx.reply('Answer to one of my messages with this.');
    await ctx.unsend(ctx.quoted.id);
    return ctx.react('👍');
  },
};
