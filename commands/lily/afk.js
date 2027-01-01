import { group, keep } from './_lib.mjs';

export default {
  name: 'afk', about: 'Tell people you are away when they call you', usage: 'afk eating', where: 'group',
  async run(ctx) {
    const { away } = group(ctx.store, ctx.chat.id);
    keep(ctx.store, ctx.chat.id, { away: { ...away, [ctx.from.id]: { username: ctx.from.username, name: ctx.from.name, why: ctx.text.slice(0, 100), since: Date.now() } } });
    return ctx.reply(`${ctx.from.name} is away${ctx.text ? `: ${ctx.text.slice(0, 100)}` : ''}. Your next message here ends it.`);
  },
};
