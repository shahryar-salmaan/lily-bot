import { MONEY, group, level, num, page, person } from './_lib.mjs';

const MEDAL = ['🥇', '🥈', '🥉'];

// Only people of this group: nobody learns here who uses the bot somewhere else.
export default {
  name: 'top', about: 'Who leads in this group', usage: 'top (or: top points)', where: 'group',
  async run(ctx) {
    const points = ctx.args[0]?.toLowerCase() === 'points'; const { messages } = group(ctx.store, ctx.chat.id);
    const list = (await ctx.members()).filter((m) => !m.is_bot)
      .map((m) => ({ name: m.name, n: points ? person(ctx.store, m.id).points : messages[m.id] || 0 }))
      .filter((m) => m.n > 0).sort((a, b) => b.n - a.n).slice(0, 10);
    if (!list.length) return ctx.reply('Nobody yet. Be the first!');
    return ctx.reply(page(points ? '🏆 Most points' : '🏆 Most active', list.map((m, i) => `${MEDAL[i] || `${i + 1}.`} ${m.name}\n${points ? `${num(m.n)} ${MONEY}` : `Level ${level(m.n)} · ${num(m.n)} ${m.n === 1 ? 'message' : 'messages'}`}`).join('\n\n'),
      !points && `${ctx.config.prefix}top points shows who has the most points.`));
  },
};
