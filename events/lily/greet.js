// Words an admin chose with /welcome and /goodbye. Without them the kit's usual welcome is said.
import { group } from '../../commands/lily/_lib.mjs';

export default {
  on: ['join', 'leave'],
  async run(ctx) {
    const own = group(ctx.store, ctx.chat.id)[ctx.type === 'join' ? 'welcome' : 'goodbye'];
    if (own === false) return true;
    if (!own) return false;
    const name = ctx.type === 'join' ? `@${ctx.from.username}` : ctx.from.name;
    await ctx.send(own.replaceAll('{name}', () => name).replaceAll('{group}', () => ctx.chat.name || 'the group'));
    return true;
  },
};
