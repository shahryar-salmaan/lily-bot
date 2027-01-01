import { group, keep, page } from './_lib.mjs';

export default {
  name: 'note', aliases: ['notes'], about: 'Notes everyone in the group can see', usage: 'note match on Friday 5 pm (note shows them, admins: note delete 2)', where: 'group',
  async run(ctx) {
    const { notes } = group(ctx.store, ctx.chat.id); const [, which] = /^delete (\d+)$/i.exec(ctx.text) || [];
    if (which) {
      if (!(await ctx.isAdmin())) return ctx.reply('Only an admin of the group can delete one.');
      if (!notes[which - 1]) return ctx.reply(`There is no number ${which}.`);
      keep(ctx.store, ctx.chat.id, { notes: notes.filter((_, i) => i !== which - 1) });
      return ctx.react('👍');
    }
    const words = ctx.text;
    if (!words) return ctx.reply(notes.length ? page('📌 Notes of this group', ...notes.map((n, i) => `${i + 1}. ${n.text}\n${n.by}`)) : page('📌 No notes yet', `Write one:\n${ctx.config.prefix}note match on Friday`));
    if (notes.length >= 20) return ctx.reply('There are 20 notes already. An admin can delete one.');
    keep(ctx.store, ctx.chat.id, { notes: [...notes, { text: words.slice(0, 300), by: ctx.from.name }] });
    return ctx.react('👍');
  },
};
