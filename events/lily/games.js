// What people write while a game is going on in their chat.
import { game } from '../../commands/lily/_play.mjs';

export default { on: 'message', async run(ctx) { return ctx.chat && !ctx.from.is_bot ? (await game(ctx.chat.id)?.hear(ctx)) === true : false; } };
