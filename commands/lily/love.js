import { page, today } from './_lib.mjs';

/** The same two people get the same number all day, whoever asks. */
export function match(a, b, day = today()) {
  let h = 2166136261;
  for (const c of [a, b].sort().join() + day) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return h % 101;
}

export default {
  name: 'love', aliases: ['ship'], about: 'How well you two match today', usage: 'love name', where: 'group',
  async run(ctx) {
    const who = ctx.args[0] || ctx.quoted ? await ctx.person(ctx.args[0]) : null;
    if (!who || who.id === ctx.from.id) return ctx.reply(`With whom? Like this:\n${ctx.config.prefix}${this.usage}`);
    const n = match(ctx.from.id, who.id); const full = Math.round(n / 10);
    return ctx.reply(page(`💞 ${ctx.from.name} and ${who.name}`, `${'❤️'.repeat(full)}${'🤍'.repeat(10 - full)}\n${n}%`));
  },
};
