# Run Lily online, for free

On a hosting site Lily stays awake day and night, without your phone or computer. These steps are for [Bot-Hosting.net](https://bot-hosting.net), where Lily was started like this in January 2027. Buttons can change, and other sites work in much the same way. We have nothing to do with the site.

## What you need

- Lily's **secret key**: in Porch under **Settings**, then **Developer**. Lost it? Open your bot there and press **New key**. The old key then stops working.
- The newest Lily: [lily-hosting.zip](https://github.com/shahryar-salmaan/lily-bot/releases/download/newest/lily-hosting.zip). Use this file and not the green **Code** button, because there everything sits inside one more folder.

## Start her

1. Make an account on the site and create a new server.
2. Give it Lily's files, in one of two ways:
   - **Import from GitHub**, if the site offers it. Use this address:

     ```
     https://github.com/shahryar-salmaan/lily-bot
     ```

   - Or **upload a file**: pick `lily-hosting.zip`.
3. Under **Runtime** choose **Node.js**, version **22 or newer**.
4. If it asks for a start file, write `index.js`.
5. Create the server and open **Environment**. Press **Add variable** for each of these:

   | Key | Value |
   | --- | --- |
   | `PORCH_BOT_KEY` | Lily's secret key. Mark it as secret if you can. |
   | `PORCH_PREFIX` | What commands start with, like `!` |
   | `PORCH_OWNER` | Your own **Porch** username, without @ |

   Or open **Raw .env** and paste all three at once, with your own values:

   ```
   PORCH_BOT_KEY=porchbot_your_key
   PORCH_PREFIX=!
   PORCH_OWNER=your_username
   ```

   Write them only on the site, never in a file on GitHub.

6. If Lily runs anywhere else, stop her there first (Ctrl+C). Two at once can answer twice.
7. Press the round arrow to restart her and open **Console**. It should say:

   ```
   117 commands ready.
   @your_bot is running. Write to it in Porch!
   ```

8. Write `!help` to her in Porch, with your own sign in front.

## Put a newer version there

**With GitHub, the easy way.** Connect it once:

1. Open **Settings**, then **GitHub**.
2. Under **Repository** write `shahryar-salmaan/lily-bot`, or your own copy. The branch is `main`.
3. Leave **Pull automatically at every restart** on and press **Connect**.
4. Press **Pull now**, then restart her.

From then on, every restart from the site's own button brings the newest Lily. The site says it only writes over files that are in the repository. `data.json` (everyone's points, pets and notes) isn't in it, so it stays.

**With the zip.** Download [lily-hosting.zip](https://github.com/shahryar-salmaan/lily-bot/releases/download/newest/lily-hosting.zip) again, upload it under **Files**, unpack it over the old files and restart. Don't delete `data.json`.

Either way, download `data.json` under **Files** now and then. If you changed Lily's own files on the site, an update takes your changes away: put your commands in new files, or use your own copy of the repository.

## Move her from a phone or computer and keep the points

1. Stop her at the old place (Ctrl+C).
2. Stop her on the site too.
3. Upload `data.json` from the old folder under **Files**, beside `index.js`. It replaces what was won on the site.
4. Start her on the site.

## If something is wrong

| You see | Do this |
| --- | --- |
| `Cannot find module … index.js` | The files are inside a folder. Move them up, so that `index.js` is not in any folder. |
| `No secret key yet` | `PORCH_BOT_KEY` is missing under **Environment**. Add it and restart. |
| `invalid bot key` | Copy the whole key again. It starts with `porchbot_`. |
| She answers twice | She still runs somewhere else. Stop her there. |
| Owner commands don't work | `PORCH_OWNER` must be your Porch username exactly. |
| She went offline by herself | Free servers can end or ask to be renewed. Look at the site for an end date. |

## Be careful

- The site holds your key. Don't show it in a screenshot. If you stop trusting the site, press **New key** in Porch.
- A free server can disappear. Download `data.json` now and then.
