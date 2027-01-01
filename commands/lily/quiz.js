import { MONEY, getJson, give, num, page, putIn, settle, won, wonText } from './_lib.mjs';

const WORTH = { easy: 20, medium: 35, hard: 50 };

// Questions from opentdb.com (free, CC BY-SA 4.0).
export default {
  name: 'quiz', aliases: ['quizbet'], about: 'A question with four answers', usage: 'quiz (or play with points: quiz 50)', where: 'chat', cooldown: 8,
  async run(ctx) {
    await ctx.typing();
    const q = (await getJson('https://opentdb.com/api.php?amount=1&type=multiple&encode=url3986').catch(() => null))?.results?.[0];
    if (!q) return ctx.reply('No questions right now. Try again in a few seconds.');
    const n = ctx.args[0] ? await putIn(ctx, ctx.args[0]) : 0; if (n === null) return undefined;
    const clear = decodeURIComponent; const right = clear(q.correct_answer);
    const all = [right, ...q.incorrect_answers.map(clear)].sort(); const at = all.indexOf(right);
    let said;
    try { said = await ctx.ask(page(`🧠 ${clear(q.question)}`, all.map((a, i) => `${'ABCD'[i]}.  ${a}`).join('\n'), 'Write A, B, C or D.')); } catch (e) { if (n) give(ctx.store, ctx.from.id, n); throw e; }
    if (!said) return n ? ctx.reply(page('⏰ Time is up', `It was ${right}.\nYou lost ${num(n)} ${MONEY}`)) : undefined;
    const ok = said.text.trim().toLowerCase().replace(/[.)]$/, ''); const yes = ok === 'abcd'[at] || ok === right.toLowerCase();
    const end = n ? settle(ctx, n, yes ? 2 : 0) : yes ? wonText(won(ctx.store, ctx.from.id, WORTH[q.difficulty] || 20)) : '';
    return said.reply(page(yes ? '✅ Right!' : `❌ It was ${'ABCD'[at]}: ${right}`, end));
  },
};
