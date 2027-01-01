export default {
  name: 'avatar', aliases: ['pfp'], about: 'Somebody\'s profile picture, big', usage: 'avatar [name]', where: 'chat', cooldown: 5,
  async run(ctx) {
    const who = ctx.args[0] || ctx.quoted ? await ctx.person(ctx.args[0]) : ctx.from;
    if (!who) return ctx.reply('I can\'t find them in this chat.');
    return who.avatar ? ctx.reply(who.name, { photo: await ctx.api.photoLink(who.avatar) }) : ctx.reply(`${who.name} has no picture.`);
  },
};
