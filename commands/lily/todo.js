import { page } from './_lib.mjs';

// Each person has one list, and it is shown only where they ask for it.
export default {
  name: 'todo', about: 'Your own list', usage: 'todo buy rice (todo shows it, todo done 2 takes one off)', where: 'chat',
  async run(ctx) {
    const key = `todo:${ctx.from.id}`; const all = ctx.store.get(key, []);
    const [, which] = /^done (\d+)$/i.exec(ctx.text) || [];
    if (which) {
      if (!all[which - 1]) return ctx.reply(`There is no number ${which}.`);
      const left = all.filter((_, i) => i !== which - 1); ctx.store.set(key, left.length ? left : null);
      return ctx.reply(`✅ ${all[which - 1]}`);
    }
    if (!ctx.text) return ctx.reply(all.length ? page('📝 Your list', all.map((t, i) => `${i + 1}. ${t}`).join('\n'), `${ctx.config.prefix}todo done 1 takes one off.`)
      : page('📝 Your list is empty', `Put something on it:\n${ctx.config.prefix}todo buy rice`));
    if (all.length >= 30) return ctx.reply('Your list is full (30). Finish something first.');
    ctx.store.set(key, [...all, ctx.text.slice(0, 200)]);
    return ctx.react('👍');
  },
};
