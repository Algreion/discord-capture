# The ddv-capture format

A capture is a ZIP file. The [Discord Data Visualizer](https://algreion.github.io/discord-data-visualizer/) reads it on its own, next to a data package, or inside one (any `.zip` in the package that holds a capture).

```
manifest.json          what the capture holds
users.json             everyone who appears in it
channels/<id>.json     one file per channel or DM
avatars/<user id>.png  optional, one per person
state.json             checkpoints only: the bookmarklet's settings
```

IDs are Discord snowflakes, stored as strings. A message's send time is in its ID: `(id >> 22) + 1420070400000` milliseconds since 1970.

## manifest.json

| Field | Meaning |
| --- | --- |
| `format` | Always `"ddv-capture"` |
| `version` | Format version, currently `1` |
| `kind` | `"export"`, or `"checkpoint"` (everything captured, unfiltered, for importing back into the bookmarklet) |
| `tool`, `toolVersion` | What made the file, e.g. `"ddv-capture-bookmarklet"` |
| `exportedAt` | ISO date |
| `mode` | `"standalone"` (to view without the data package) or `"integrated"` (to add on top of it) |
| `scope` | `"all"`, `"self"` or `"others"`: whose messages the export holds |
| `filtered` | `true` if messages were left out (by mode or by user filters) |
| `me` | The capturing account: `{id, username, global_name, avatar, detectedBy}` |
| `counts` | `{channels, messages, users}` |
| `guilds` | `{<server id>: {name}}` |
| `channels` | `{<channel id>: channel entry}`, see below |
| `messageFields` | Short descriptions of the message fields (the table below) |
| `mergedFrom` | Merged captures only: how many were merged |

A channel entry:

| Field | Meaning |
| --- | --- |
| `name` | Channel name, or `null` for a DM |
| `kind` | `"guild"` or `"dm"` |
| `guildId` | Server ID, or `null` |
| `recipients` | DMs: the other people's user IDs |
| `stored`, `messages` | Messages captured / messages in this file |
| `status` | `"complete"`, `"partial"` or `"none"` |
| `coverage` | Stretches captured without gaps, as `[[from id, to id], …]`. `"0"` as the start means "from the very first message" |
| `coverageTime` | The same stretches as ISO dates (`null` for the very start) |
| `present`, `presentAt` | Newest message ID (and date) seen when capturing; `complete` means coverage reaches it |
| `updatedAt` | When the channel was last captured |
| `file` | `channels/<id>.json` |

## users.json

`{<user id>: {username, global_name, avatar, bot}}`. `avatar` is a path inside the ZIP (`avatars/<id>.png`) or `null`; `bot` is only present when `true`.

It holds message authors, people mentioned in message text and the capturing account. A checkpoint also keeps people from the user filter; one made before version 0.2.2 can hold people whose channels were deleted since, whom no message refers to.

## channels/&lt;id&gt;.json

```json
{"id": "…", "name": "general", "kind": "guild", "guildId": "…", "guildName": "My Server", "messages": [ … ], "own": [ … ]}
```

`messages` are sorted oldest first. Each message has `id` and `a`; the other fields appear only when they apply.

| Field | Meaning |
| --- | --- |
| `id` | Message ID |
| `a` | Author ID (see users.json) |
| `c` | Content, in Discord markdown |
| `at` | Attachment URLs |
| `e` | Edited at (ms) |
| `r` | ID of the message this replies to (type 19), or that was pinned (type 6) |
| `p` | `1` if pinned when captured |
| `rx` | Reactions: `[[emoji, count, 1 if yours]]`; custom emoji as `<:name:id>` |
| `st` | Sticker names |
| `ty` | Discord message type, when not a normal message or reply |
| `fw` | Forwarded message: `{c, at}` |
| `an` | Webhook display name |
| `call` | Call: `{end: ms or null}` |
| `tg` | User added to or removed from a group DM (types 1 and 2) |

`own` (optional): your own messages that a filtered export left out, as `{id, p, rx}`, plus your pin events (type 6). The visualizer puts these pins and reactions on the copies of your messages in Discord's data package.