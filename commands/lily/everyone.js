export default {
  name: 'everyone', aliases: ['tagall'], about: 'Call everyone in the group', usage: 'everyone match in ten minutes', who: 'group admin', where: 'group', cooldown: 300,
  async run(ctx) {
    const all = (await ctx.members()).filter((m) => !m.is_bot && m.id !== ctx.from.id);
    return ctx.reply(`📣 ${ctx.text || 'Look here!'}\n\n${all.map((m) => `@${m.username}`).join(' ')}`);
  },
};
