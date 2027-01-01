import { between, page, won, wonText } from './_lib.mjs';

export default {
  name: 'guess', about: 'Guess my number in four tries', where: 'chat', cooldown: 5,
  async run(ctx) {
    const n = between(1, 30); let say = page('🔢 Guess my number', 'It is from 1 to 30, and you have four tries.'); let at = ctx;
    for (let left = 4; left > 0; left -= 1) {
      const next = await at.ask(say);
      if (!next) return undefined;   // they left: no message after two minutes of quiet
      at = next; const g = Number(at.text);
      if (g === n) return at.reply(page(`🎉 Yes, ${n}!`, wonText(won(ctx.store, ctx.from.id, left * 15))));
      say = `${g > n ? '⬇️ Lower' : g < n ? '⬆️ Higher' : 'A number, please'}\n${left - 1} ${left === 2 ? 'try' : 'tries'} left`;
    }
    return at.reply(`It was ${n}. Next time!`);
  },
};
