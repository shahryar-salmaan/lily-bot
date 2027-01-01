export default {
  name: 'dice',
  aliases: ['roll'],
  about: 'Roll a dice (or any number)',
  usage: 'dice [highest number] (or several: dice 3d6)',
  async run(ctx) {
    const [, n, of] = /^(\d{1,2})d(\d{1,4})$/i.exec(ctx.args[0] || '') || [];
    if (n > 0 && of > 1) {
      const all = Array.from({ length: Math.min(n, 20) }, () => 1 + Math.floor(Math.random() * of));
      return ctx.reply(`🎲 ${all.join(' + ')}\n= ${all.reduce((a, b) => a + b, 0)}`);
    }
    const most = Math.min(Math.max(parseInt(ctx.args[0], 10) || 6, 2), 1000000);
    return ctx.reply(`🎲 ${1 + Math.floor(Math.random() * most)}`);
  },
};
