import { group, keep } from './_lib.mjs';

export default {
  name: 'welcome', aliases: ['goodbye'], about: 'What I say when someone comes or goes', usage: 'welcome Hi {name}, welcome to {group}! (or: welcome off. The same with goodbye)', who: 'group admin', where: 'group',
  async run(ctx) {
    const on = ctx.command; const now = group(ctx.store, ctx.chat.id)[on];
    if (!ctx.text) return ctx.reply(now === false ? 'It is off.' : now || `Nothing of your own yet. Like this:\n${ctx.config.prefix}${on} ${on === 'welcome' ? 'Hi {name}, welcome to {group}!' : 'Bye {name}!'}`);
    keep(ctx.store, ctx.chat.id, { [on]: ctx.text.toLowerCase() === 'off' ? false : ctx.text.slice(0, 500) });
    return ctx.react('👍');
  },
};
