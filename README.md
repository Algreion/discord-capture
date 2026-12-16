# Discord Capture

A bookmarklet that saves the Discord messages you scroll past, other people's included, so you can open them in the [Discord Data Visualizer](https://algreion.github.io/discord-data-visualizer/). Everything stays in your browser.

**Get it: [algreion.github.io/discord-capture](https://algreion.github.io/discord-capture/)**

*Unofficial · Not affiliated with Discord*

## How to use it

1. On the page above, drag the **Discord Capture** button to your bookmarks bar. Or copy it, add a new bookmark and paste it as the URL.
2. Open [discord.com](https://discord.com/app) in your browser, open a channel or DM and click the bookmark.
3. Choose a mode, then scroll up through the conversation yourself or press **Auto-scroll**.
4. Press **Download export ZIP** and drop it into the visualizer, on its own or together with your data package.

Works in desktop Chrome, Edge and Firefox. It doesn't run in the Discord app.

| Mode | Exports |
| --- | --- |
| Archive · everyone | Your messages and everyone else's, to explore without Discord's data package |
| Archive · only me | Just your own messages |
| Companion · others only | Other people's messages, to add on top of your official data package |

## How it works

It reads the messages Discord's own app loads while you scroll and keeps them in your browser (IndexedDB on discord.com) until you download them. It makes no Discord API requests of its own and uploads nothing. Attachments are saved as links; avatars are downloaded once per person from Discord's CDN, without your login.

Download a **checkpoint** now and then: it keeps everything so far and can be imported again, in the same or another browser.

The page also merges several captures into one, and can put captures inside your data package ZIP so the visualizer opens everything from a single file. That runs in your browser too.

## Before you use it

- **Discord's rules.** Discord's Terms of Service don't allow modifying its app or automating user accounts. Discord Capture only reads what the app already loads, but running any script on Discord carries some risk. Auto-scroll scrolls for you, which is closer to automation: scrolling yourself, or the Slow pace, is the safer choice. Use it at your own risk.
- **Other people's messages.** Captures may hold other people's messages. Keep them private, don't share or publish them, and delete what you no longer need.

## For developers

- [FORMAT.md](FORMAT.md) describes the ZIP the bookmarklet exports.
- `src/bookmarklet.js` is the source and `src/text.json` holds the panel's longer texts and styles. The source was recovered from the published bookmarklet, so most names are single letters.
- `npm install`, then `npm run build`: rebuilds `bookmarklet.txt` and the button in `index.html`.

## License

[MIT](LICENSE)
