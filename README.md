# Lily 🌸

A friendly bot for [Porch](https://porch.bd): games, a garden and pets, things to look up, and help for groups. 117 commands.

## Start her

1. In Porch open **Settings**, then **Developer**, and make a new bot. Copy its secret key.
2. Install [Node.js](https://nodejs.org) 22 or newer.
3. In this folder run `npm start` and paste the key. That's all; nothing else to install.

[GUIDE.md](GUIDE.md) explains it step by step for a phone, a PC or a server, and how to write your own commands.

On a server you can give settings without a file: `PORCH_BOT_KEY`, `PORCH_PREFIX` (like `!`) and `PORCH_OWNER` (your Porch username).

> **Never share `config.json`** (your secret key) or `data.json` (what Lily remembers). Git leaves them out by itself; the upload button on a website doesn't.

## What she can do

Write `/help` to her. `/help games` explains a kind, `/help wordle` one command.

| For | Commands |
| --- | --- |
| Games | ttt, connect, blackjack, rps, slots, duel, quiz, guess, flip, luck, sicbo, dice |
| Play together | wordle, trivia, flag, capital, hangman, scramble, emoji, riddle, sum, chain, tord, rather, never, topic |
| Your little world | garden, plant, harvest, fish, pet, shop, gift, bestie |
| Points | daily (more when you come every day), work, points, pay, top, card |
| Fun | meme, pic, joke, fact, advice, cat (dog, fox, duck), hug (and eight more), 8ball, compliment, tease, rate, who, style, love, wanted, quote, say, song |
| Look up | wiki, define, rhyme, weather, prayer, time, currency, show, anime, book, recipe, pokemon, genshin, today, quake, freegames, tr |
| Tools | remind, reminders, todo, calc, units, countdown, birthday, poll, choose, teams, qr, morse, binary, count, forgetme |
| Group | rank, stats, rules, note, giveaway, group, avatar, afk |
| Group admins | auto, question, repeat, calm, switch, warn, welcome, goodbye, everyone, levels, unsend, kick, rename, nickname, pin |

For warn (third time), kick, rename and pin, make Lily an admin of the group.

By herself she answers when somebody says her name, says good night, wishes a happy birthday, tells people when somebody is away, and counts messages for levels.

Her points are only for fun. They are not Porch coins and can't be bought or sold.

Times (daily points, questions, birthdays) go by the clock in Bangladesh.

## What she keeps

Points and what belongs to them (garden, pet, gifts), how many messages people write in a group, and what people ask her to keep: notes, rules, lists, reminders, birthdays (without the year), warnings, why they are away, answers of a group. It stays in `data.json` on your own device. The words of other messages are not kept. Anyone can write `/forgetme`.

What someone looks up, translates or has her say is sent to the service that answers it.

## Thanks

- Ideas: XaviaBot (MIT licence, RFS-ADRENO (DimensityDU) / XaviaTeam). The code here is new and runs on the Porch Bot Kit (MIT licence).
- Quiz questions: opentdb.com (CC BY-SA 4.0). Translations: MyMemory. Weather: open-meteo.com. Encyclopedia: Wikipedia. Songs: Deezer, half a minute each. Joke pictures: memegen.link. Memes: meme-api.com. Anime quotes: animechan.io. Dictionary: dictionaryapi.dev. Rhymes: datamuse.com. Currency: [Rates By Exchange Rate API](https://www.exchangerate-api.com). Prayer times: aladhan.com. Series: [TVmaze](https://www.tvmaze.com) (CC BY-SA). Anime: kitsu.io. Books: openlibrary.org. Recipes: themealdb.com. Pokémon: pokeapi.co. Earthquakes: USGS. Free games: [GamerPower](https://www.gamerpower.com). Jokes: jokeapi.dev. Facts: uselessfacts.jsph.pl. Advice: adviceslip.com. Animals: thecatapi.com, dog.ceo, randomfox.ca, random-d.uk. QR codes: goqr.me. Voice: Google Translate, not an official service for bots, so it may stop one day.
- Genshin: genshin-db-api, made by fans. Genshin Impact belongs to HoYoverse; this bot is not connected with them.
