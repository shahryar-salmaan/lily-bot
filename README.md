# 🌸 Lily

**A friendly bot for your chats on [Porch](https://porch.bd).** She plays games with your group, grows a garden with you, looks things up and helps admins keep order.

117 commands. Free, open, and nothing to install besides Node.js.

![Lily playing Wordle, showing a garden and a pet, and guessing flags in a chat](pictures/chat.png)

## What she can do

| | | Try |
| --- | --- | --- |
| 🎮 | **Games** for you or two: tic tac toe, Connect Four, blackjack, rock paper scissors, slots, duels | `/ttt` `/connect` `/blackjack` |
| 🥳 | **Play together**, the whole group at once: wordle, trivia, flags, hangman, emoji riddles, word chain | `/wordle` `/trivia` `/flag` |
| 🌱 | **Your little world**: plant flowers, go fishing, raise a pet, send gifts, have a best friend | `/garden` `/fish` `/pet` |
| 🌸 | **Points** to win, share and spend, with more for every day in a row | `/daily` `/card` `/top` |
| 🎉 | **Fun**: memes, jokes, cats and dogs, hugs, half a minute of a song | `/meme` `/hug` `/song` |
| 🔎 | **Look up**: weather, prayer times, currency, dictionary, anime, series, books, recipes, Genshin | `/prayer` `/define` `/anime` |
| 🧰 | **Tools**: reminders, lists, polls, countdowns, teams, units, QR codes | `/remind` `/countdown` `/qr` |
| 🏡 | **Groups**: levels, stats, rules, notes, giveaways | `/stats` `/rank` `/giveaway` |
| 🛡️ | **For admins**: welcome words, warnings, a daily question, automatic answers, kinds of commands on or off | `/welcome` `/question` `/switch` |

Write `/help` to her for the menu, `/help games` for one kind and `/help wordle` for one command. Say "thanks Lily" and she answers too.

Her points are only for fun. They are not Porch coins and can't be bought or sold.

## Start your own Lily

**First, make her account.** In Porch open **Settings**, then **Developer**, and make a new bot. Copy its secret key.

**On an Android phone:** install [Termux](https://f-droid.org/packages/com.termux/) from F-Droid, then paste these one after the other:

```
pkg update -y && pkg install -y libc++ nodejs curl unzip
```

```
curl -L -o lily.zip https://github.com/shahryar-salmaan/lily-bot/archive/refs/heads/main.zip && unzip -o lily.zip
```

```
cd ~/lily-bot-main && npm start
```

**On a computer:** install [Node.js](https://nodejs.org) 22 or newer. Press the green **Code** button above, then **Download ZIP**, and unpack it. Open a terminal in that folder and write `npm start`.

She asks for the key, your Porch username and the sign her commands start with. Then add her to a group and write `/help`.

She is awake as long as the program runs. Some phones put Termux to sleep, so a computer or a small server is better for day and night. There you can give the settings without a file: `PORCH_BOT_KEY`, `PORCH_PREFIX` (like `!`) and `PORCH_OWNER` (your Porch username). [GUIDE.md](GUIDE.md) explains every step.

> 🔑 **Never share `config.json`** (your secret key) or `data.json` (what Lily remembers). Git leaves them out by itself; the upload button on a website doesn't.

## Good to know

- **Something only works for admins?** For kick, rename, pin and the third warning, make Lily an admin of the group too.
- **Too much for your group?** An admin can turn a whole kind off: `/switch games off`.
- **Which clock?** Daily points, questions and birthdays go by the time in Bangladesh.
- **A newer version?** Get the ZIP again and unpack it over the old folder. Your key and everyone's points stay.

## Add your own command

One file is one command. Save this as `commands/hello.js` and start Lily again:

```js
export default {
  name: 'hello',
  about: 'I say hello',
  run: (ctx) => ctx.reply(`Hello, ${ctx.from.name}! 🌸`),
};
```

Now `/hello` works. [GUIDE.md](GUIDE.md) shows much more: questions, photos, polls, points, things that happen by themselves. [API.md](API.md) is for writing a bot in another language.

## What she keeps

Points and what belongs to them (garden, pet, gifts), how many messages people write in a group, and what people ask her to keep: notes, rules, lists, reminders, birthdays (without the year), warnings, why they are away, a group's automatic answers. It stays in `data.json` on your own device. The words of other messages are not kept.

What someone looks up, translates or has her say is sent to the service that answers it.

Anyone can write `/forgetme`, and she forgets them. Only warnings stay, because they belong to the group.

## Thanks

- Ideas: XaviaBot (MIT licence, RFS-ADRENO (DimensityDU) / XaviaTeam). The code here is new and runs on the Porch Bot Kit (MIT licence).
- Quiz questions: opentdb.com (CC BY-SA 4.0). Translations: MyMemory. Weather: open-meteo.com. Encyclopedia: Wikipedia. Songs: Deezer, half a minute each. Joke pictures: memegen.link. Memes: meme-api.com. Anime quotes: animechan.io. Dictionary: dictionaryapi.dev. Rhymes: datamuse.com. Currency: [Rates By Exchange Rate API](https://www.exchangerate-api.com). Prayer times: aladhan.com. Series: [TVmaze](https://www.tvmaze.com) (CC BY-SA). Anime: kitsu.io. Books: openlibrary.org. Recipes: themealdb.com. Pokémon: pokeapi.co. Earthquakes: USGS. Free games: [GamerPower](https://www.gamerpower.com). Jokes: jokeapi.dev. Facts: uselessfacts.jsph.pl. Advice: adviceslip.com. Animals: thecatapi.com, dog.ceo, randomfox.ca, random-d.uk. QR codes: goqr.me. Voice: Google Translate, not an official service for bots, so it may stop one day.
- Genshin: genshin-db-api, made by fans. Genshin Impact belongs to HoYoverse; this bot is not connected with them.

## Licence

[MIT](LICENSE): use her, change her, make her yours.
