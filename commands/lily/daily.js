import { MONEY, between, change, num, page, person, today } from './_lib.mjs';

export default {
  name: 'daily', aliases: ['claim'], about: 'Your points for today; more when you come every day',
  async run(ctx) {
    const p = person(ctx.store, ctx.from.id);
    if (p.daily === today()) return ctx.reply(page('🎁 You already had today\'s', `Come back tomorrow!\n${ctx.config.prefix}work earns some more.`));
    const streak = p.daily === today(Date.now() - 86400000) ? (p.streak || 1) + 1 : 1;
    const n = between(100, 300) + Math.min(streak - 1, 10) * 20;
    change(ctx.store, ctx.from.id, { daily: today(), streak, points: p.points + n });
    return ctx.reply(page('🎁 Your points for today', `+${n} ${MONEY}${streak > 1 ? `\n🔥 ${streak} days in a row` : ''}\nYou have ${num(p.points + n)} ${MONEY}`));
  },
};
