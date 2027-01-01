import { group, keep, page } from './_lib.mjs';

export default {
  name: 'rules', about: 'The rules of this group', usage: 'rules (admins: rules set Be kind..., rules clear)', where: 'group',
  async run(ctx) {
    const what = ctx.args[0]?.toLowerCase();
    if (what === 'set' || what === 'clear') {
      if (!(await ctx.isAdmin())) return ctx.reply('Only an admin of the group can change them.');
      const words = what === 'set' ? ctx.text.replace(/^set\s*/i, '').slice(0, 2000) : '';
      if (what === 'set' && !words) return ctx.reply(`Write them behind it: ${ctx.config.prefix}rules set Be kind`);
      keep(ctx.store, ctx.chat.id, { rules: words });
      return ctx.react('👍');
    }
    return ctx.reply(page('📜 Rules of this group', group(ctx.store, ctx.chat.id).rules || 'None yet.'));
  },
};
