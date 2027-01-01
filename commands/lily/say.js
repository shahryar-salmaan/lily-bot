// Google's voice. Not an official service for bots, so it may stop one day; then this command only says so.
export default {
  name: 'say', aliases: ['tts'], about: 'I say it aloud', usage: 'say good morning everyone', where: 'chat', cooldown: 8,
  async run(ctx) {
    const words = [...(ctx.text || ctx.quoted?.text || '')].slice(0, 190).join('');
    if (!words) return ctx.reply(`Like this:\n${ctx.config.prefix}${this.usage}`);
    const r = await fetch(`https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${/[\u0980-\u09ff]/.test(words) ? 'bn' : 'en'}&q=${encodeURIComponent(words)}`, { signal: AbortSignal.timeout(15000) }).catch(() => null);
    if (!r?.ok || !/^audio/.test(r.headers.get('content-type') || '')) return ctx.reply('I lost my voice. Try again later.');
    return ctx.reply('', { voice: Buffer.from(await r.arrayBuffer()) });
  },
};
