// Looking things up. All of these services are free and need no account.
import { getJson, page, wait } from './_lib.mjs';

const like = (ctx, c) => ctx.reply(`Like this:\n${ctx.config.prefix}${c.usage.replace(/ \(.*$/s, '')}`);
const text = (html) => String(html || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, '\'').trim();
const short = (t, n = 500) => { const s = String(t || '').trim(); return s.length > n ? `${s.slice(0, s.lastIndexOf(' ', n))}…` : s; };
/** With its picture, or without when that one is gone. */
const withPhoto = async (ctx, words, photo) => { if (photo && ctx.chat) try { return await ctx.reply(words, { photo }); } catch { /* without */ } return ctx.reply(words); };
/** A command that asks a service: what goes wrong there is said in plain words. */
const look = (c) => ({ kind: 'search', cooldown: 5, ...c, async run(ctx) { if (!ctx.text && c.needs !== false) return like(ctx, this); await ctx.typing(); let a; try { a = await c.find(ctx); } catch { return ctx.reply('That service is not answering right now. Try again in a minute.'); } return a === null ? ctx.reply(`I found nothing for "${ctx.text.slice(0, 60)}".`) : a && ctx.reply(a); } });
const placeOf = async (name) => (await getJson(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(name)}`))?.results?.[0];
const clock = (at, timeZone) => new Date(at).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone });

export default [
  look({
    name: 'define', aliases: ['meaning'], about: 'What an English word means', usage: 'define calm',
    async find(ctx) {
      const w = (await getJson(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(ctx.text.slice(0, 40))}`))?.[0]; if (!w) return null;
      return page(`📘 ${w.word}${w.phonetic ? `\n${w.phonetic}` : ''}`, ...w.meanings.slice(0, 3).map((m) => `${m.partOfSpeech}\n${m.definitions.slice(0, 2).map((d) => `• ${d.definition}${d.example ? `\n   “${d.example}”` : ''}`).join('\n')}`));
    },
  }),
  look({
    name: 'rhyme', about: 'Words that rhyme', usage: 'rhyme love',
    async find(ctx) { const all = await getJson(`https://api.datamuse.com/words?rel_rhy=${encodeURIComponent(ctx.args[0])}&max=15`); return all?.length ? page(`🎶 Rhymes with ${ctx.args[0]}`, all.map((x) => x.word).join(' · ')) : null; },
  }),
  look({
    name: 'currency', aliases: ['convert'], about: 'Change one currency into another', usage: 'currency 100 usd bdt',
    async find(ctx) {
      const [, n = '1', from, to = 'bdt'] = /^([\d.,]+)?\s*([a-z]{3})(?:\s+(?:to\s+|in\s+)?([a-z]{3}))?$/i.exec(ctx.text) || []; if (!from) return 'Like this: 100 usd bdt';
      const r = await getJson(`https://open.er-api.com/v6/latest/${from.toUpperCase()}`); const rate = r?.rates?.[to.toUpperCase()]; if (!rate) return null;
      const much = Number(n.replace(/,/g, '')); const all = much * rate; const nice = (x) => x.toLocaleString('en-US', { maximumFractionDigits: x < 1 ? 4 : 2 });
      return page(`💱 ${nice(much)} ${from.toUpperCase()}\n= ${nice(all)} ${to.toUpperCase()}`, `1 ${from.toUpperCase()} is ${nice(rate)} ${to.toUpperCase()}\nRates by exchangerate-api.com, new once a day`);
    },
  }),
  look({
    name: 'time', about: 'What time it is somewhere', usage: 'time Tokyo',
    async find(ctx) { const p = await placeOf(ctx.text); if (!p) return null; return `🕐 ${clock(Date.now(), p.timezone)}\n${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: p.timezone })}\n\n${[p.name, p.country].filter(Boolean).join(', ')}`; },
  }),
  look({
    name: 'prayer', aliases: ['namaz', 'salah'], about: 'Prayer times today', usage: 'prayer Dhaka', needs: false,
    async find(ctx) {
      const p = await placeOf(ctx.text || 'Dhaka'); if (!p) return null; const d = new Date().toLocaleDateString('en-GB', { timeZone: p.timezone }).replaceAll('/', '-');
      const bd = ['BD', 'IN', 'PK'].includes(p.country_code); const r = (await getJson(`https://api.aladhan.com/v1/timings/${d}?latitude=${p.latitude}&longitude=${p.longitude}&timezonestring=${encodeURIComponent(p.timezone)}${bd ? '&method=1&school=1' : ''}`))?.data; if (!r) return null;
      const at = (t) => { const [h, m] = r.timings[t].slice(0, 5).split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
      return page(`🕌 ${p.name}\n${r.date.hijri.day} ${r.date.hijri.month.en} ${r.date.hijri.year}`, ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map((t) => `${t}: ${at(t)}`).join('\n'), 'Your mosque can be a few minutes different.');
    },
  }),
  look({
    name: 'show', aliases: ['series', 'tv'], about: 'About a TV series', usage: 'show Dark',
    async find(ctx) { const s = await getJson(`https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(ctx.text)}`); if (!s) return null; await withPhoto(ctx, page(`📺 ${s.name}`, [s.premiered && `${s.premiered.slice(0, 4)}${s.ended ? ` to ${s.ended.slice(0, 4)}` : ', still going'}`, s.genres?.join(', '), s.rating?.average && `⭐ ${s.rating.average} of 10`].filter(Boolean).join('\n'), short(text(s.summary)), s.url), s.image?.medium); return undefined; },
  }),
  look({
    name: 'anime', about: 'About an anime', usage: 'anime Naruto',
    async find(ctx) {
      const all = (await getJson(`https://kitsu.io/api/edge/anime?filter%5Btext%5D=${encodeURIComponent(ctx.text)}&page%5Blimit%5D=5`))?.data; const a = all?.map((x) => x.attributes).find((x) => !x.nsfw && x.ageRating !== 'R18'); if (!a) return null;
      await withPhoto(ctx, page(`🎌 ${a.canonicalTitle}`, [a.startDate?.slice(0, 4), a.episodeCount && `${a.episodeCount} episodes`, a.averageRating && `⭐ ${Math.round(a.averageRating) / 10} of 10`].filter(Boolean).join(' · '), short(a.synopsis)), a.posterImage?.small); return undefined;
    },
  }),
  look({
    name: 'book', about: 'About a book', usage: 'book Dune',
    async find(ctx) { const b = (await getJson(`https://openlibrary.org/search.json?q=${encodeURIComponent(ctx.text)}&limit=1&fields=title,author_name,first_publish_year,cover_i,key,number_of_pages_median`))?.docs?.[0]; if (!b) return null; await withPhoto(ctx, page(`📚 ${b.title}`, [b.author_name?.slice(0, 2).join(', '), b.first_publish_year && `First printed ${b.first_publish_year}`, b.number_of_pages_median && `${b.number_of_pages_median} pages`].filter(Boolean).join('\n'), `https://openlibrary.org${b.key}`), b.cover_i && `https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg`); return undefined; },
  }),
  look({
    name: 'recipe', aliases: ['cook'], about: 'How to cook something', usage: 'recipe biryani (or only: recipe)', needs: false,
    async find(ctx) {
      const m = (await getJson(ctx.text ? `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(ctx.text)}` : 'https://www.themealdb.com/api/json/v1/1/random.php'))?.meals?.[0]; if (!m) return null;
      const need = Array.from({ length: 20 }, (_, i) => [m[`strIngredient${i + 1}`]?.trim(), m[`strMeasure${i + 1}`]?.trim()]).filter(([n]) => n).map(([n, q]) => `• ${n}${q ? `, ${q}` : ''}`);
      await withPhoto(ctx, page(`🍲 ${m.strMeal}`, need.join('\n'), m.strInstructions.replace(/\r/g, '').replace(/\n{2,}/g, '\n').trim()), m.strMealThumb && `${m.strMealThumb}/medium`); return undefined;
    },
  }),
  look({
    name: 'pokemon', about: 'About a Pokémon', usage: 'pokemon pikachu',
    async find(ctx) { const p = await getJson(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(ctx.args[0].toLowerCase())}`); if (!p) return null; const stat = (n) => p.stats.find((s) => s.stat.name === n)?.base_stat; await withPhoto(ctx, page(`${p.name[0].toUpperCase()}${p.name.slice(1)}\nNumber ${p.id}`, `${p.types.map((t) => t.type.name).join(' and ')}\n${p.height / 10} m, ${p.weight / 10} kg`, `Life ${stat('hp')}\nAttack ${stat('attack')}\nDefence ${stat('defense')}\nSpeed ${stat('speed')}`), p.sprites?.other?.['official-artwork']?.front_default); return undefined; },
  }),
  look({
    name: 'today', aliases: ['history'], about: 'What happened on this day', usage: 'today', needs: false,
    async find() { const [, m, d] = new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10).split('-'); const all = (await getJson(`https://en.wikipedia.org/api/rest_v1/feed/onthisday/selected/${m}/${d}`))?.selected; if (!all?.length) return null; return page('📅 On this day', ...[...all].sort(() => Math.random() - 0.5).slice(0, 4).sort((a, b) => a.year - b.year).map((e) => `${e.year}\n${e.text.replace(/ ?\([^)]*pictured\)/g, '')}`), 'From Wikipedia'); },
  }),
  look({
    name: 'quake', aliases: ['earthquake'], about: 'The last earthquakes near Bangladesh', usage: 'quake', needs: false,
    async find() { const all = (await getJson('https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&latitude=23.8&longitude=90.4&maxradiuskm=1000&limit=4'))?.features; if (!all?.length) return null; return page('🌏 Last earthquakes near Bangladesh', ...all.map((f) => `${f.properties.mag.toFixed(1)} · ${f.properties.place}\n${wait(Date.now() - f.properties.time).replace(/^(\d+) h.*/, (t, h) => (h > 47 ? `${Math.floor(h / 24)} days` : t))} ago`), 'From USGS. Smaller ones are not in their list.'); },
  }),
  look({
    name: 'freegames', about: 'PC games you can get for free now', usage: 'freegames', needs: false,
    async find() { const all = await getJson('https://www.gamerpower.com/api/giveaways?platform=pc&type=game&sort-by=popularity'); return all?.length ? page('🎮 Free right now', ...all.slice(0, 5).map((g) => `${g.title.replace(/ Giveaway$/, '')}\n${g.end_date === 'N/A' ? 'no end known' : `until ${g.end_date.slice(0, 10)}`}\n${g.open_giveaway_url}`), 'From gamerpower.com') : null; },
  }),
];
