import { group, keep, page } from './_lib.mjs';

const MOST = 3;

// The third warning removes them, when an admin of the group has made the bot an admin too.
export default {
  name: 'warn', aliases: ['unwarn', 'warnings'], about: 'Warn somebody; the third time they are removed', usage: 'warn name why (unwarn name, warnings)', who: 'group admin', where: 'group',
  async run(ctx) {
    const { warnings } = group(ctx.store, ctx.chat.id); const members = await ctx.members();
    if (ctx.command === 'warnings') {
      const list = members.filter((m) => warnings[m.id]?.length).map((m) => `${m.name}: ${warnings[m.id].length} of ${MOST}\n${warnings[m.id].map((w) => `• ${w}`).join('\n')}`);
      return ctx.reply(list.length ? page('⚠️ Warnings', ...list) : 'Nobody has a warning.');
    }
    const named = ctx.args[0]?.startsWith('@') || !ctx.quoted; const who = await ctx.person(named ? ctx.args[0] : null);
    if (!who || !(named ? ctx.args[0] : true)) return ctx.reply(`Who? Like this:\n${ctx.config.prefix}warn @name why, or answer to their message.`);
    const had = warnings[who.id] || [];
    if (ctx.command === 'unwarn') {
      keep(ctx.store, ctx.chat.id, { warnings: { ...warnings, [who.id]: had.slice(0, -1) } });
      return ctx.reply(had.length ? `One warning taken back. ${who.name} has ${had.length - 1}.` : `${who.name} has no warnings.`);
    }
    if (who.admin || who.is_bot) return ctx.reply('Admins and bots can\'t be warned.');
    const why = ctx.args.slice(named ? 1 : 0).join(' ').slice(0, 200) || 'no reason given'; const now = [...had, why];
    keep(ctx.store, ctx.chat.id, { warnings: { ...warnings, [who.id]: now } });
    if (now.length < MOST) return ctx.reply(page(`⚠️ @${who.username}, warning ${now.length} of ${MOST}`, why));
    try { await ctx.group('remove', { person: who.id }); } catch { return ctx.reply(`${who.name} has ${now.length} warnings. I can't remove them: make me an admin, or do it yourself.`); }
    keep(ctx.store, ctx.chat.id, { warnings: { ...group(ctx.store, ctx.chat.id).warnings, [who.id]: [] } });
    return ctx.reply(`${who.name} was removed after ${MOST} warnings.`);
  },
};
