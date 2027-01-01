import { group, keep } from './_lib.mjs';

export default {
  name: 'levels', about: 'Say it when someone reaches a new level', usage: 'levels on (or off)', who: 'group admin', where: 'group',
  async run(ctx) {
    const on = { on: true, off: false }[ctx.args[0]?.toLowerCase()];
    if (on === undefined) return ctx.reply(`It is ${group(ctx.store, ctx.chat.id).levels ? 'on' : 'off'}. ${ctx.config.prefix}levels on or off changes it.`);
    keep(ctx.store, ctx.chat.id, { levels: on });
    return ctx.react('👍');
  },
};
