import { MONEY, between, change, person, num, page, pick, wait } from './_lib.mjs';

const HOUR = 3600000;
const JOBS = ['swept the shrine steps', 'sold tea at the harbour', 'guarded the city gate', 'caught a runaway cat', 'painted festival lanterns', 'carried letters up the mountain', 'cooked for forty hungry guards', 'fixed a leaking boat'];

export default {
  name: 'work', about: 'Earn points, once an hour',
  async run(ctx) {
    const p = person(ctx.store, ctx.from.id); const left = (p.worked || 0) + HOUR - Date.now();
    if (left > 0) return ctx.reply(page('😴 Rest a little', `You can work again in ${wait(left)}.`));
    const n = between(20, 100);
    change(ctx.store, ctx.from.id, { worked: Date.now(), points: p.points + n });
    return ctx.reply(page(`💼 You ${pick(JOBS)}`, `+${n} ${MONEY}\nYou have ${num(p.points + n)} ${MONEY}`));
  },
};
