/* Discord Capture: bookmarklet source.

   This file was recovered from the published (minified) bookmarklet and reformatted, so most names are single
   letters. The behaviour is exactly what the bookmarklet runs; build.mjs turns this file back into it.

   What it does, in short:
   - Runs only on discord.com. Clicking the bookmarklet again shows or hides its panel.
   - Reads the message lists Discord's own app loads (by watching the page's own requests) and what is on screen.
     It makes no Discord API calls of its own. Avatars are fetched from Discord's CDN without your login.
   - "Pause capturing" (cfg.paused) stops all of that until it is unticked; exports and imports keep working.
   - Stores everything in this browser (IndexedDB "ddv-capture" on discord.com) until you download it.
   - Exports a ZIP in the ddv-capture format (see FORMAT.md) for the Discord Data Visualizer.

   The panel's longer texts and styles live in text.json. build.mjs packs that file into the "__TEXT__" string below. */
(async () => {
  "use strict";
  const t = window,
    n = document,
    e = (t) => {
      const e = n.createElement("div");
      ((e.textContent = t),
        (e.style.cssText =
          'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483647;background:#111214;color:#f2f3f5;font:600 14px/1.4 "gg sans","Noto Sans","Segoe UI",sans-serif;padding:10px 16px;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.5);max-width:90vw;text-align:center'),
        n.body.append(e),
        setTimeout(() => e.remove(), 4500));
    };
  if (!/(^|\.)discord\.com$/.test(location.hostname) && !t.__DDVX_TEST)
    return void e("Discord Capture only works on discord.com");
  if (t.__DDVX) return void t.__DDVX.toggle();
  t.__DDVX = { toggle() {} };
  const s = "0.2.3",
    a = (t) => new Promise((n) => setTimeout(n, t)),
    o = () => new Promise((t) => setTimeout(t, 0)),
    i = 1420070400000n,
    c = (t) => Number((BigInt(t) >> 22n) + i),
    r = (t) => (BigInt(Math.floor(t)) - i) << 22n,
    l = (t, n) => t.length - n.length || (t < n ? -1 : t > n ? 1 : 0),
    d = (t, n) => (t > n ? t : n),
    u = (t) =>
      String(t ?? "").replace(
        /[&<>"']/g,
        (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t],
      ),
    f = (t) => Number(t).toLocaleString("en-US"),
    p = (t, n, e) => f(t) + " " + (1 === t ? n : e || n + "s"),
    m = (t) =>
      t < 1e3
        ? String(t)
        : t < 1e6
          ? (t / 1e3).toFixed(t < 1e4 ? 1 : 0).replace(/\.0$/, "") + "k"
          : (t / 1e6).toFixed(1).replace(/\.0$/, "") + "M",
    h = (t) => new Date(t).toLocaleDateString(void 0, { year: "numeric", month: "short", day: "numeric" }),
    v = (t) =>
      new Date(t).toLocaleString(void 0, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    g = (t) => new Date(t).toISOString(),
    w = async (t, n, e = 120) => {
      const s = Date.now() + n;
      for (; Date.now() < s;) {
        if (t()) return !0;
        await a(e);
      }
      return !!t();
    },
    b = () => ({
      mode: null,
      scope: "all",
      avatars: !0,
      marks: !0,
      badges: !0,
      autosave: !0,
      pace: 1500,
      skip: !0,
      paused: !1,
      f: { users: { m: "off", ids: [] }, servers: { m: "off", ids: [] } },
      anc: null,
      min: !1,
    }),
    y = {
      cfg: {
        mode: null,
        scope: "all",
        avatars: !0,
        marks: !0,
        badges: !0,
        autosave: !0,
        pace: 1500,
        skip: !0,
        paused: !1,
        f: { users: { m: "off", ids: [] }, servers: { m: "off", ids: [] } },
        anc: null,
        min: !1,
      },
      me: null,
      users: new Map(),
      ch: new Map(),
      guilds: new Map(),
      av: new Map(),
      ready: !1,
      off: !1,
      o: null,
      skipped: 0,
      partial: !1,
    },
    recording = () => !!y.cfg.mode && !y.cfg.paused,
    k = [];
  let x = !1,
    $ = !1,
    S = !1,
    D = 0,
    C = 0;
  function O(t) {
    let n = y.ch.get(t);
    return (
      n ||
        ((n = {
          id: t,
          g: null,
          n: null,
          k: null,
          R: [],
          pres: 0n,
          banner: null,
          msgs: new Map(),
          i: null,
          upd: 0,
          req: 0,
          l: !0,
        }),
        y.ch.set(t, n)),
      n
    );
  }
  function M(t, n, e) {
    if (e < n) return;
    const s = [...t.R, [n, e]].sort((t, n) => (t[0] < n[0] ? -1 : t[0] > n[0] ? 1 : 0)),
      a = [];
    for (const t of s) {
      const n = a[a.length - 1];
      n && t[0] <= n[1] + 1n ? t[1] > n[1] && (n[1] = t[1]) : a.push([t[0], t[1]]);
    }
    t.R = a;
  }
  const U = (t) =>
    t && t.R.length
      ? 1 === t.R.length && 0n === t.R[0][0] && t.pres && t.R[0][1] >= t.pres
        ? "c"
        : "p"
      : "n";
  function N(t) {
    const n = [];
    let e = -1n;
    for (const [s, a] of t.R) (s > e + 1n && n.push([e + 1n, s - 1n]), (e = a));
    return ((!t.pres || e < t.pres) && n.push([e + 1n, null]), n);
  }
  function T(t, n) {
    const e = ((t) => t.i || (t.i = [...t.msgs.keys()].sort(l)))(t),
      s = n.toString();
    let a = 0,
      o = e.length;
    for (; a < o;) {
      const t = (a + o) >> 1;
      l(e[t], s) < 0 ? (a = t + 1) : (o = t);
    }
    return e[a] || null;
  }
  const Z = (t, n) => {
    const e = BigInt(n);
    return t.R.find((t) => t[0] <= e && e <= t[1]) || null;
  };
  function J(t) {
    const n = y.cfg.f.users,
      e = y.me && y.me.id;
    return !(
      ("block" === n.m && n.ids.includes(t)) ||
      ("allow" === n.m && !n.ids.includes(t)) ||
      ("integrated" === y.cfg.mode && e && t === e) ||
      ("standalone" === y.cfg.mode && "self" === y.cfg.scope && t !== e)
    );
  }
  function A(t, n) {
    const e = y.cfg.f.servers,
      s = n || (y.ch.get(t) || {}).g || null;
    return "block" === e.m ? !(s && e.ids.includes(s)) : "allow" !== e.m || (!!s && e.ids.includes(s));
  }
  const q = () => "integrated" === y.cfg.mode || ("standalone" === y.cfg.mode && "self" === y.cfg.scope);
  function B(t, n) {
    if (!t || !t.id) return;
    let e = y.users.get(t.id);
    if ((e || ((e = {}), y.users.set(t.id, e), (x = !0)), n || !e.u)) {
      const n = { u: t.username || null, n: t.global_name || null, av: t.avatar || null };
      ((e.u === n.u && e.n === n.n && e.av === n.av) || (Object.assign(e, n), (x = !0)),
        t.bot && !e.bot && ((e.bot = !0), (x = !0)));
    }
  }
  const R = (t) => (t || []).map((t) => t && (t.url || t.proxy_url)).filter(Boolean);
  function P(t) {
    const n = { id: t.id, a: (t.author && t.author.id) || null };
    t.content && (n.c = t.content);
    const e = R(t.attachments);
    (e.length && (n.at = e),
      t.edited_timestamp && (n.e = Date.parse(t.edited_timestamp)),
      (19 === t.type || 6 === t.type) &&
        t.message_reference &&
        t.message_reference.message_id &&
        (n.r = t.message_reference.message_id),
      t.pinned && (n.p = 1));
    const s = (t.reactions || [])
      .map((t) => {
        const n = t.emoji || {},
          e = t.count_details,
          s = [
            n.id ? `<${n.animated ? "a" : ""}:${n.name || "_"}:${n.id}>` : n.name,
            e ? (e.normal || 0) + (e.burst || 0) : t.count || 0,
          ];
        return ((t.me || t.me_burst) && s.push(1), s);
      })
      .filter((t) => t[0] && t[1] > 0);
    (s.length && (n.rx = s),
      t.sticker_items && t.sticker_items.length && (n.st = t.sticker_items.map((t) => t.name)),
      t.type && 19 !== t.type && (n.ty = t.type));
    const a = t.message_snapshots && t.message_snapshots[0] && t.message_snapshots[0].message;
    if (a) {
      const t = {};
      a.content && (t.c = a.content);
      const e = R(a.attachments);
      (e.length && (t.at = e), (t.c || t.at) && (n.fw = t));
    }
    return (
      t.webhook_id && t.author && (n.an = t.author.global_name || t.author.username || null),
      t.call && (n.call = { end: t.call.ended_timestamp ? Date.parse(t.call.ended_timestamp) : null }),
      (1 === t.type || 2 === t.type) && t.mentions && t.mentions[0] && (n.tg = t.mentions[0].id),
      n
    );
  }
  const z = /\/api\/v\d+\/channels\/\d+\/messages(?:\?|$)/;
  function I(t, n, e) {
    if (!y.off)
      if (y.ready)
        try {
          Y(t, n, 0, K());
        } catch (t) {}
      else k.push([t, n, e, K()]);
  }
  function L(t, n, e, s) {
    if (!y.cfg.mode) return (y.skipped++, (Vt.l = !0), null);
    if (y.cfg.paused || !A(t, n)) return null;
    const a = O(t);
    (!a.g && n && (a.g = n), !a.k && a.g && (a.k = "@me" === a.g ? "dm" : "guild"));
    let o = 0,
      i = null,
      c = null;
    for (const n of e) {
      if (!n || !n.id) continue;
      if (n.channel_id && n.channel_id !== t) continue;
      const e = BigInt(n.id);
      ((null === i || e < i) && (i = e), (null === c || e > c) && (c = e), B(n.author, !0));
      for (const t of n.mentions || []) B(t, !1);
      n.referenced_message && n.referenced_message.author && B(n.referenced_message.author, !1);
      const s = P(n),
        r = a.msgs.get(n.id);
      (r || o++,
        (r && JSON.stringify(r) === JSON.stringify(s)) || (a.msgs.set(n.id, s), (a.l = !0)),
        lt(n.author));
    }
    return (
      o && ((a.i = null), (a.upd = Date.now()), (a.l = !0), (Vt.l = !0)),
      { c: a, added: o, mn: i, mx: c }
    );
  }
  function Y(t, e, s, a) {
    if (!Array.isArray(e)) return;
    const o = new URL(t, location.origin),
      i = /\/channels\/(\d+)\/messages$/.exec(o.pathname);
    if (!i) return;
    const c = i[1],
      l = o.searchParams,
      u = y.ch.get(c);
    if (!(
      (a && (a.c === c || location.pathname.includes("/threads/" + c))) ||
      n.querySelector(`li[id^="chat-messages-${c}-"]`)
    ))
      return;
    const f = L(c, (u && u.g) || (a ? a.g : null), e);
    if (!f) return;
    const { c: p, mn: m, mx: h } = f,
      v = +l.get("limit") || 50,
      g = l.get("before"),
      w = l.get("after"),
      b = l.get("around"),
      k = e.length,
      x = r(Date.now()),
      $ = null !== h && h > x ? h : x;
    (g
      ? M(p, k ? m : 0n, BigInt(g) - 1n)
      : w
        ? (M(p, BigInt(w) + 1n, k < v ? $ : h), k < v && (p.pres = d(p.pres, $)))
        : b
          ? k && M(p, m, h)
          : (M(p, k ? m : 0n, $), (p.pres = d(p.pres, $))),
      (p.l = !0),
      (p.upd = Date.now()),
      p.req++,
      Pt.on && Pt.cid === c && ((Pt.v = performance.now()), (Pt.$ = 0), (Pt.S = !1)),
      (Vt.l = !0));
  }
  const E =
      t.__DDVX_ORIG ||
      (t.__DDVX_ORIG = {
        open: XMLHttpRequest.prototype.open,
        send: XMLHttpRequest.prototype.send,
        fetch: t.fetch,
      }),
    j = (t) => {
      if (!t) return null;
      const n = Object.keys(t).find((t) => t.startsWith("__reactFiber$"));
      return n ? t[n] : null;
    };
  let W;
  const X = (t) => {
    try {
      return null == t
        ? null
        : "string" == typeof t
          ? t
          : "number" == typeof t
            ? new Date(t).toISOString()
            : t.toISOString
              ? t.toISOString()
              : null;
    } catch (t) {
      return null;
    }
  };
  function G(t) {
    const n = t.author || {},
      e = t.messageSnapshots || t.message_snapshots || [],
      s = t.call;
    return {
      id: String(t.id),
      channel_id: t.channel_id || t.channelId,
      type: t.type,
      content: "string" == typeof t.content ? t.content : "",
      author: {
        id: n.id,
        username: n.username,
        global_name: void 0 !== n.globalName ? n.globalName : n.global_name || null,
        avatar: n.avatar || null,
        bot: !!n.bot,
      },
      attachments: (t.attachments || []).map((t) => ({ url: t.url || t.proxy_url })),
      edited_timestamp: X(void 0 !== t.editedTimestamp ? t.editedTimestamp : t.edited_timestamp),
      message_reference: t.messageReference || t.message_reference,
      sticker_items: t.stickerItems || t.sticker_items,
      message_snapshots: e
        .map((t) => ({
          message: t && t.message ? { content: t.message.content, attachments: t.message.attachments } : null,
        }))
        .filter((t) => t.message),
      webhook_id: t.webhookId || t.webhook_id,
      pinned: t.pinned,
      reactions: Array.isArray(t.reactions) ? t.reactions : [],
      call: s
        ? { ended_timestamp: X(void 0 !== s.endedTimestamp ? s.endedTimestamp : s.ended_timestamp) }
        : null,
      mentions: [],
    };
  }
  const H = {};
  function F(t, e, s) {
    if (!recording()) return !0;
    const a = kt(t),
      o = (function (t, e) {
        const s = n.querySelector('ol[data-list-id="chat-messages"]');
        if (!s) return null;
        const a =
            (e.length && n.getElementById(`chat-messages-${t}-${e[0]}`)) ||
            n.getElementById(`chat-messages-${t}-${t}`) ||
            s,
          o = [];
        let i = j(a);
        for (let n = 0; i && n < 80 && !o.length; n++, i = i.return)
          for (const n of [i, i.alternate]) {
            const e = n && n.memoizedProps && n.memoizedProps.messages;
            e && Array.isArray(e._array) && String(e.channelId) === t && !o.includes(e) && o.push(e);
          }
        let c = null;
        for (const t of o) {
          const n = new Set(t._array.map((t) => t && String(t.id)));
          e.every((t) => n.has(t)) && (!c || t._array.length > c._array.length) && (c = t);
        }
        return c;
      })(t, a);
    if (!o) {
      const s = y.ch.get(t),
        o = a.filter((t) => !(s && s.msgs.has(t))),
        i = o.length
          ? (function (t, e) {
              const s = [];
              for (const a of e) {
                let e = j(n.getElementById(`chat-messages-${t}-${a}`));
                for (let t = 0; e && t < 8; t++, e = e.return) {
                  const t = e.memoizedProps && e.memoizedProps.message;
                  if (t && String(t.id) === a) {
                    s.push(t);
                    break;
                  }
                }
              }
              return s;
            })(t, o).filter((t) => !((t.state && "SENT" !== t.state) || 64 & (t.flags || 0)))
          : [];
      return i.length
        ? ((W = !0), L(t, e, i.map(G)) && (Vt.l = !0), !0)
        : (o.length && void 0 === W && (W = null), null !== W);
    }
    !0 !== W && (W = !0);
    const i = o._array.filter((t) => t && t.id && (!t.state || "SENT" === t.state) && !(64 & (t.flags || 0))),
      c =
        i.length +
        ":" +
        (i[0] && i[0].id) +
        ":" +
        (i.length && i[i.length - 1].id) +
        ":" +
        !!o.hasMoreAfter +
        ":" +
        !!o.cached;
    if (!s && H[t] === c) return !0;
    if (((H[t] = c), !i.length)) {
      if (!(
        !0 !== o.ready ||
        !1 !== o.hasMoreBefore ||
        !1 !== o.hasMoreAfter ||
        o.cached ||
        (y.ch.get(t) && y.ch.get(t).R.length)
      )) {
        const n = L(t, e, []);
        if (n) {
          const t = r(Date.now());
          (M(n.c, 0n, t), (n.c.pres = d(n.c.pres, t)), (n.c.l = !0), n.c.req++, (Vt.l = !0));
        }
      }
      return !0;
    }
    const l = i.map(G),
      u = y.ch.get(t);
    if (u) {
      const n = new Set(l.map((t) => t.id)),
        s = BigInt(l[0].id),
        a = BigInt(l[l.length - 1].id);
      for (const o of u.msgs.keys()) {
        const i = BigInt(o);
        if (i > s && i < a && !n.has(o)) return (L(t, e, l), !0);
      }
    }
    const f = L(t, e, l);
    if (!f) return !0;
    const { c: p, added: m, mn: h, mx: v } = f,
      g = r(Date.now());
    return (
      M(p, h, v),
      !1 !== o.hasMoreAfter ||
        !1 === o.ready ||
        o.cached ||
        (M(p, h, v > g ? v : g), (p.pres = d(p.pres, v > g ? v : g))),
      m && p.req++,
      (p.l = !0),
      (Vt.l = !0),
      !0
    );
  }
  function K() {
    const t = /^\/channels\/(@me|\d+)\/(\d+)(?:\/(\d+))?/.exec(location.pathname);
    return t ? { g: t[1], c: t[2], m: t[3] || null } : null;
  }
  const Q = (t) =>
    !!t.closest(
      'ol[data-list-id="chat-messages"],[class*="messageContent"],[class*="embed"],[role="dialog"],[id^="ddvx"]',
    );
  function V() {
    return n.title
      .replace(/^\(\d+\)\s*/, "")
      .replace(/^[\u2022*]\s*/, "")
      .replace(/\s*[-|]\s*Discord$/, "")
      .split(" | ")
      .map((t) => t.trim())
      .filter((t) => t && "Discord" !== t);
  }
  function _(t) {
    const n = t.querySelector('[class*="name"]');
    let e = n ? n.textContent : "";
    return (
      e ||
        (e = (t.getAttribute("aria-label") || "")
          .replace(/^[^,]*(unread|mention)[^,]*,\s*/i, "")
          .replace(/\s*\([^)]*\)\s*$/, "")),
      (e = String(e || "")
        .replace(/[\u200b-\u200f\ufeff]/g, "")
        .trim()),
      e || null
    );
  }
  function tt(t) {
    const e = n.querySelector(`a[href="/channels/${t.g}/${t.c}"]`);
    if (e && !Q(e)) {
      const t = _(e);
      if (t) return [t, 2];
    }
    const s = n.querySelector(
      'section[class*="title"] h1, [class*="titleWrapper"] h1, [class*="chat"] [class*="title"] h1',
    );
    if (s && s.textContent.trim()) return [s.textContent.trim(), 1];
    const a = V()[0];
    return a ? [a.replace(/^[#@]/, ""), 1] : null;
  }
  function nt(t) {
    if ("@me" === t) return null;
    const e = n.querySelector(`[data-list-item-id="guildsnav___${t}"]`),
      s = e && (e.closest("[data-dnd-name]") || e.querySelector("[data-dnd-name]"));
    if (s && s.getAttribute("data-dnd-name")) return s.getAttribute("data-dnd-name");
    if (e && e.getAttribute("aria-label"))
      return e
        .getAttribute("aria-label")
        .replace(/^[^,]*mentions?,\s*/i, "")
        .trim();
    const a = K();
    if (a && a.g === t) {
      const t = V();
      if (t[1]) return t[1];
    }
    return null;
  }
  const et = (t) => {
    const n = y.users.get(t);
    return (n && (n.n || n.u)) || t;
  };
  function st(t) {
    if ("@me" === t) return "Direct messages";
    let n = y.guilds.get(t);
    return (
      !n && t && ((n = nt(t)), n && (y.guilds.set(t, n), ($ = !0))),
      n || (t ? "server " + t.slice(-5) : "unknown server")
    );
  }
  const at = (t) =>
      ("dm" === t.k ? "@" : "#") +
      ((t) =>
        t.n ||
        ("dm" === t.k
          ? (function (t) {
              const n = y.me && y.me.id,
                e = new Set();
              for (const s of t.msgs.values()) if ((s.a && s.a !== n && e.add(s.a), e.size > 3)) break;
              return [...e].map(et).join(", ") || null;
            })(t)
          : null) ||
        "channel " + t.id.slice(-5))(t) +
      ("dm" === t.k ? "" : " \xb7 " + st(t.g)),
    ot = [],
    it = new Set(),
    ct = new Set();
  let rt = !1;
  function lt(t) {
    t &&
      t.id &&
      t.avatar &&
      y.cfg.avatars &&
      !y.av.has(t.id) &&
      !it.has(t.id) &&
      !ct.has(t.id) &&
      (it.add(t.id),
      ot.push([t.id, t.avatar]),
      (async function () {
        if (!rt) {
          rt = !0;
          try {
            for (; ot.length && !y.off;) {
              const [t, n] = ot.shift();
              try {
                const e = { h: n, b: await dt(`https://cdn.discordapp.com/avatars/${t}/${n}.png?size=128`) };
                y.users.has(t) &&
                  (y.av.set(t, e), y.cfg.autosave && ut.d && ut.put("av", t, e).catch(() => {}));
              } catch (n) {
                ct.add(t);
              } finally {
                it.delete(t);
              }
              await a(120);
            }
          } finally {
            rt = !1;
          }
        }
      })());
  }
  /* Forgets everyone no captured message refers to any more (left behind by a deleted channel or an older
     checkpoint), with their avatar. Kept: authors, people mentioned in message text or added to / removed from a
     group DM, you, and whoever is in the user filter. Does nothing if the saved data could not be fully loaded. */
  function prune() {
    if (y.partial) return;
    const keep = new Set(y.cfg.f.users.ids),
      scan = (t) => {
        if (t && t.includes("<@")) for (const n of t.matchAll(/<@!?(\d+)>/g)) keep.add(n[1]);
      };
    y.me && keep.add(y.me.id);
    for (const t of y.ch.values())
      for (const n of t.msgs.values())
        (n.a && keep.add(n.a), n.tg && keep.add(n.tg), scan(n.c), n.fw && scan(n.fw.c));
    for (const t of y.users.keys()) keep.has(t) || (y.users.delete(t), (x = !0));
    for (const [t, n] of y.av)
      keep.has(t) ||
        (n.url && URL.revokeObjectURL(n.url), y.av.delete(t), ut.d && ut.del("av", t).catch(() => {}));
    for (let t = ot.length; t--;) keep.has(ot[t][0]) || it.delete(ot.splice(t, 1)[0][0]);
  }
  async function dt(e) {
    try {
      const n = await E.fetch.call(t, e, { mode: "cors", credentials: "omit" });
      if (n.ok) {
        const t = await n.blob();
        if (t.size) return t;
      }
    } catch (t) {}
    return new Promise((t, s) => {
      const a = new Image();
      ((a.crossOrigin = "anonymous"),
        (a.onload = () => {
          try {
            const e = n.createElement("canvas");
            ((e.width = a.naturalWidth),
              (e.height = a.naturalHeight),
              e.getContext("2d").drawImage(a, 0, 0),
              e.toBlob((n) => {
                n ? t(n) : s(new Error("canvas"));
              }, "image/png"));
          } catch (t) {
            s(t);
          }
        }),
        (a.onerror = () => s(new Error("img"))),
        (a.src = e));
    });
  }
  const ut = {
      d: null,
      open() {
        return new Promise((t, n) => {
          const e = indexedDB.open("ddv-capture", 1);
          ((e.onupgradeneeded = () => {
            for (const t of ["kv", "ch", "av"])
              e.result.objectStoreNames.contains(t) || e.result.createObjectStore(t);
          }),
            (e.onsuccess = () => t((this.d = e.result))),
            (e.onerror = () => n(e.error)),
            (e.onblocked = () => n(new Error("blocked"))));
        });
      },
      tx(t, n, e) {
        return new Promise((s, a) => {
          const o = this.d.transaction(t, n),
            i = e(o.objectStore(t));
          ((o.oncomplete = () => s(i && i.result)), (o.onerror = o.onabort = () => a(o.error)));
        });
      },
      get(t, n) {
        return this.tx(t, "readonly", (t) => t.get(n));
      },
      put(t, n, e) {
        return this.tx(t, "readwrite", (t) => t.put(e, n));
      },
      del(t, n) {
        return this.tx(t, "readwrite", (t) => t.delete(n));
      },
      all(t) {
        return new Promise((n, e) => {
          const s = [],
            a = this.d.transaction(t),
            o = a.objectStore(t).openCursor();
          ((o.onsuccess = () => {
            const t = o.result;
            t && (s.push([t.key, t.value]), t.continue());
          }),
            (a.oncomplete = () => n(s)),
            (a.onerror = () => e(a.error)));
        });
      },
      clear() {
        return Promise.all(["kv", "ch", "av"].map((t) => this.tx(t, "readwrite", (t) => t.clear())));
      },
    },
    ft = (t) => t.map((t) => [t[0].toString(), t[1].toString()]),
    pt = (t) => ({
      id: t.id,
      g: t.g,
      n: t.n,
      k: t.k,
      R: ft(t.R),
      pres: t.pres.toString(),
      banner: t.banner ? t.banner.toString() : null,
      upd: t.upd,
      m: [...t.msgs.values()],
    });
  function mt(t) {
    const n = O(t.id);
    ((n.g = n.g || t.g), (n.n = n.n || t.n), (n.k = n.k || t.k), (n.upd = Math.max(n.upd, t.upd || 0)));
    for (const [e, s] of t.R || []) M(n, BigInt(e), BigInt(s));
    ((n.pres = d(n.pres, BigInt(t.pres || 0))), t.banner && (n.banner = BigInt(t.banner)));
    for (const e of t.m || []) n.msgs.has(e.id) || n.msgs.set(e.id, e);
    return ((n.i = null), n);
  }
  async function ht(t) {
    if (ut.d && y.ready && !y.D)
      if (y.C) y.O = !0;
      else {
        ((y.C = !0), (C = Date.now()));
        try {
          if (y.cfg.autosave || t) {
            performance.now();
            let t = 0;
            for (const n of y.ch.values()) n.l && ((n.l = !1), await ut.put("ch", n.id, pt(n)), t++);
            (x && ((x = !1), await ut.put("kv", "users", [...y.users])),
              $ && (($ = !1), await ut.put("kv", "guilds", [...y.guilds])),
              (D = Date.now()));
          }
          S && ((S = !1), await ut.put("kv", "cfg", y.cfg), await ut.put("kv", "me", y.me));
        } catch (t) {
        } finally {
          ((y.C = !1), y.O && !y.D && ((y.O = !1), ht(t)));
        }
      }
  }
  const vt = (() => {
      const t = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let e = n;
        for (let t = 0; t < 8; t++) e = 1 & e ? 3988292384 ^ (e >>> 1) : e >>> 1;
        t[n] = e >>> 0;
      }
      return t;
    })(),
    gt = (t) => {
      let n = 4294967295;
      for (let e = 0; e < t.length; e++) n = vt[255 & (n ^ t[e])] ^ (n >>> 8);
      return (4294967295 ^ n) >>> 0;
    };
  async function wt(t) {
    const n = t.size,
      e = Math.min(n, 65557),
      s = new DataView(await t.slice(n - e).arrayBuffer());
    let a = -1;
    for (let t = s.byteLength - 22; t >= 0; t--)
      if (101010256 === s.getUint32(t, !0)) {
        a = t;
        break;
      }
    if (a < 0) throw new Error("Not a ZIP file");
    const o = s.getUint16(a + 10, !0),
      i = s.getUint32(a + 12, !0),
      c = s.getUint32(a + 16, !0),
      r = new DataView(await t.slice(c, c + i).arrayBuffer()),
      l = new TextDecoder(),
      d = new Map();
    let u = 0;
    for (let n = 0; n < o && u + 46 <= r.byteLength && 33639248 === r.getUint32(u, !0); n++) {
      const n = r.getUint16(u + 10, !0),
        e = r.getUint32(u + 16, !0),
        s = r.getUint32(u + 20, !0),
        a = r.getUint16(u + 28, !0),
        o = r.getUint16(u + 30, !0),
        i = r.getUint16(u + 32, !0),
        c = r.getUint32(u + 42, !0),
        f = l.decode(new Uint8Array(r.buffer, u + 46, a));
      ((u += 46 + a + o + i),
        d.set(f, {
          crc: e,
          async raw() {
            const e = new DataView(await t.slice(c, c + 30).arrayBuffer()),
              a = c + 30 + e.getUint16(26, !0) + e.getUint16(28, !0);
            let o = t.slice(a, a + s).stream();
            if (8 === n) o = o.pipeThrough(new DecompressionStream("deflate-raw"));
            else if (n) throw new Error("Unsupported ZIP compression");
            return new Response(o);
          },
          async text() {
            return (await this.raw()).text();
          },
          async bytes() {
            return new Uint8Array(await (await this.raw()).arrayBuffer());
          },
          async blob(t) {
            return new Blob([await this.bytes()], { type: t || "" });
          },
        }));
    }
    return d;
  }
  async function bt(t) {
    if (t || y.cfg.mode || (await cn(), y.cfg.mode)) {
      if (!t && q() && !y.me && (await ln(), !y.me)) return on("Export needs to know which account is yours");
      sn("Preparing\u2026");
      try {
        t && prune();
        const { blob: e, total: a } = await (async function (t) {
            const n = [],
              e = {},
              a = new Set(),
              i = {},
              r = {},
              d = y.me && y.me.id,
              u = "block" === y.cfg.f.users.m ? y.cfg.f.users.ids : [];
            let f = 0,
              p = 0;
            const m = new Set(),
              h = [...y.ch.values()].sort((t, n) => l(t.id, n.id));
            for (const e of h) {
              if (
                (++p % 25 == 0 && (sn(`Collecting messages\u2026 ${p}/${h.length} channels`), await o()),
                !t && !A(e.id, e.g))
              )
                continue;
              const s = [...e.msgs.values()].filter((n) => t || J(n.a)).sort((t, n) => l(t.id, n.id)),
                u = U(e),
                v = {
                  name: e.n || null,
                  kind: e.k || null,
                  guildId: e.g && "@me" !== e.g ? e.g : null,
                  stored: e.msgs.size,
                  messages: s.length,
                  status: { c: "complete", p: "partial", n: "none" }[u],
                  coverage: ft(e.R),
                  coverageTime: e.R.map((t) => [0n === t[0] ? null : g(c(t[0])), g(c(t[1]))]),
                  present: e.pres.toString(),
                  presentAt: e.pres ? g(c(e.pres)) : null,
                  updatedAt: e.upd ? g(e.upd) : null,
                };
              if ("dm" === e.k) {
                const t = new Set();
                for (const n of e.msgs.values()) n.a && n.a !== d && t.add(n.a);
                ((v.recipients = [...t]), t.forEach((t) => a.add(t)));
              }
              const w =
                t || !d
                  ? []
                  : [...e.msgs.values()]
                      .filter((t) => t.a === d && !J(d) && (t.p || t.rx || 6 === t.ty))
                      .sort((t, n) => l(t.id, n.id))
                      .map((t) =>
                        6 === t.ty
                          ? t
                          : { id: t.id, ...(t.p ? { p: 1 } : {}), ...(t.rx ? { rx: t.rx } : {}) },
                      );
              (s.length || w.length || t) &&
                ((v.file = `channels/${e.id}.json`),
                n.push([
                  v.file,
                  JSON.stringify({
                    id: e.id,
                    name: v.name,
                    kind: v.kind,
                    guildId: v.guildId,
                    guildName: (v.guildId && y.guilds.get(v.guildId)) || null,
                    messages: s,
                    ...(w.length ? { own: w } : {}),
                  }),
                ]));
              for (const n of t ? e.msgs.values() : s) n.a && m.add(n.a);
              for (const t of s)
                if ((t.a && a.add(t.a), t.tg && a.add(t.tg), t.c && t.c.includes("<@")))
                  for (const n of t.c.matchAll(/<@!?(\d+)>/g)) a.add(n[1]);
              ((i[e.id] = v),
                (f += s.length),
                v.guildId && (r[v.guildId] = { name: y.guilds.get(v.guildId) || null }));
            }
            d && a.add(d);
            const v = t ? [...y.users.keys()] : [...a].filter((t) => !u.includes(t));
            (sn("Fetching avatars\u2026"),
              await (async function (t) {
                if (y.cfg.avatars) {
                  for (const n of t) {
                    const t = y.users.get(n);
                    t && t.av && lt({ id: n, avatar: t.av });
                  }
                  await w(() => !ot.length && !rt, 2e4, 250);
                }
              })(v.filter((t) => m.has(t) || t === d)),
              sn("Packing\u2026"));
            for (const t of v) {
              const s = y.users.get(t);
              if (!s) continue;
              const a = y.av.get(t);
              let o = null;
              (a && a.b && ((o = `avatars/${t}.png`), n.push([o, a.b, !1])),
                (e[t] = {
                  username: s.u || null,
                  global_name: s.n || null,
                  avatar: o,
                  ...(s.bot ? { bot: !0 } : {}),
                }));
            }
            const b = d && y.users.get(d),
              k = {
                format: "ddv-capture",
                version: 1,
                kind: t ? "checkpoint" : "export",
                tool: "ddv-capture-bookmarklet",
                toolVersion: s,
                exportedAt: g(Date.now()),
                mode: y.cfg.mode,
                scope: "integrated" === y.cfg.mode ? "others" : y.cfg.mode ? y.cfg.scope : null,
                filtered:
                  !t &&
                  ("off" !== y.cfg.f.users.m ||
                    "integrated" === y.cfg.mode ||
                    ("standalone" === y.cfg.mode && "self" === y.cfg.scope)),
                me: d
                  ? {
                      id: d,
                      username: (b && b.u) || null,
                      global_name: (b && b.n) || y.o || null,
                      avatar: e[d] ? e[d].avatar : null,
                      detectedBy: y.me.src,
                    }
                  : null,
                counts: { channels: Object.keys(i).length, messages: f, users: Object.keys(e).length },
                guilds: r,
                channels: i,
                messageFields: jt.mf,
              };
            (n.unshift(["manifest.json", JSON.stringify(k, null, 1)], ["users.json", JSON.stringify(e)]),
              t && n.push(["state.json", JSON.stringify({ cfg: y.cfg, me: y.me })]));
            const x = await (async function (t, n) {
              const e = new TextEncoder(),
                s = new Date(),
                a = (s.getHours() << 11) | (s.getMinutes() << 5) | (s.getSeconds() >> 1),
                i = ((s.getFullYear() - 1980) << 9) | ((s.getMonth() + 1) << 5) | s.getDate(),
                c = [],
                r = [];
              let l = 0,
                d = 0;
              for (const [s, u, p] of t) {
                const m =
                    "string" == typeof u
                      ? e.encode(u)
                      : u instanceof Blob
                        ? new Uint8Array(await u.arrayBuffer())
                        : u,
                  h = gt(m);
                let v = m,
                  g = 0;
                if (!1 !== p && m.length > 200 && "function" == typeof CompressionStream)
                  try {
                    const t = new Uint8Array(
                      await new Response(
                        new Blob([m]).stream().pipeThrough(new CompressionStream("deflate-raw")),
                      ).arrayBuffer(),
                    );
                    t.length < m.length && ((v = t), (g = 8));
                  } catch (f) {}
                const w = e.encode(s),
                  b = new DataView(new ArrayBuffer(30)),
                  y = new DataView(new ArrayBuffer(46));
                (b.setUint32(0, 67324752, !0),
                  b.setUint16(4, 20, !0),
                  b.setUint16(6, 2048, !0),
                  b.setUint16(8, g, !0),
                  b.setUint16(10, a, !0),
                  b.setUint16(12, i, !0),
                  b.setUint32(14, h, !0),
                  b.setUint32(18, v.length, !0),
                  b.setUint32(22, m.length, !0),
                  b.setUint16(26, w.length, !0),
                  y.setUint32(0, 33639248, !0),
                  y.setUint16(4, 20, !0),
                  y.setUint16(6, 20, !0),
                  y.setUint16(8, 2048, !0),
                  y.setUint16(10, g, !0),
                  y.setUint16(12, a, !0),
                  y.setUint16(14, i, !0),
                  y.setUint32(16, h, !0),
                  y.setUint32(20, v.length, !0),
                  y.setUint32(24, m.length, !0),
                  y.setUint16(28, w.length, !0),
                  y.setUint32(42, l, !0),
                  c.push(b, w, v),
                  r.push(y, w),
                  (l += 30 + w.length + v.length),
                  n && ++d % 20 == 0 && (n(d, t.length), await o()));
              }
              const u = r.reduce((t, n) => t + n.byteLength, 0),
                f = new DataView(new ArrayBuffer(22));
              return (
                f.setUint32(0, 101010256, !0),
                f.setUint16(8, t.length, !0),
                f.setUint16(10, t.length, !0),
                f.setUint32(12, u, !0),
                f.setUint32(16, l, !0),
                new Blob([...c, ...r, f], { type: "application/zip" })
              );
            })(n, (t, n) => sn(`Packing\u2026 ${t}/${n} files`));
            return { blob: x, total: f, man: k };
          })(t),
          i = new Date()
            .toISOString()
            .slice(0, 16)
            .replace(/[-:T]/g, "")
            .replace(/^(\d{8})/, "$1-");
        (!(function (t, e) {
          const s = n.createElement("a");
          ((s.href = URL.createObjectURL(t)),
            (s.download = e),
            n.body.append(s),
            s.click(),
            s.remove(),
            setTimeout(() => URL.revokeObjectURL(s.href), 6e4));
        })(e, `discord-capture-${t ? "checkpoint" : y.cfg.mode}-${i}.zip`),
          an(),
          on(t ? "Checkpoint downloaded" : `Exported ${f(a)} messages`));
      } catch (t) {
        (an(), on("Export failed: " + ((t && t.message) || t)));
      }
    }
  }
  function yt(n) {
    (history.pushState(null, "", n), t.dispatchEvent(new PopStateEvent("popstate", { state: null })));
  }
  const kt = (t) =>
    [...n.querySelectorAll('ol[data-list-id="chat-messages"] li[id^="chat-messages-"]')]
      .map((t) => /^chat-messages-(\d+)-(\d+)$/.exec(t.id))
      .filter((n) => n && n[1] === t && n[2] !== t)
      .map((t) => t[2])
      .sort(l);
  async function xt(t, e) {
    yt(t);
    const s = await w(() => {
      const t = K();
      return t && t.c === e && kt(e).length;
    }, 3e3);
    if (!s) {
      const s = n.querySelector(`a[href="${t}"]`);
      s &&
        !Q(s) &&
        (s.click(),
        await w(() => {
          const t = K();
          return t && t.c === e;
        }, 2500));
    }
    return s;
  }
  async function $t() {
    (yt("/channels/@me"), await a(1300));
  }
  async function St(t, n, e) {
    const s = O(t),
      a = s.g || (K() || {}).g;
    if (!a) return (on("Unknown server for this channel. Open it once first."), !1);
    const o = `/channels/${a}/${t}` + (n ? "/" + n : ""),
      i = s.req;
    (e && (await $t()), await xt(o, t));
    let c = await w(() => s.req > i, 3500);
    return (c || e || (await $t(), await xt(o, t), (c = await w(() => s.req > i, 3500))), c);
  }
  function Dt(t) {
    if (!t || !t.R.length) return { mid: null, gap: [0n, null] };
    const n = N(t);
    if (!n.length) return null;
    const e = n[n.length - 1];
    return { mid: null === e[1] ? null : T(t, e[1] + 1n), gap: e };
  }
  async function Ct(t) {
    if (y.cfg.paused) return on("Capturing is paused. Untick Pause capturing first.");
    const n = Dt(y.ch.get(t));
    if (!n) return on("This channel is complete");
    (Pt.on && It("manual"),
      on(n.mid ? "Jumping to the edge of the newest gap\u2026" : "Loading the latest messages\u2026"));
    const e = await St(t, n.mid, !1);
    y.cfg.paused ||
      on(
        e ? "Resumed: scroll up or press Auto-scroll" : "Discord did not load anything. Try Reload channel.",
      );
  }
  let Ot = 0,
    Mt = null;
  function Ut() {
    const t = n.querySelector('ol[data-list-id="chat-messages"]');
    if (!t) return null;
    if (Mt && Mt.isConnected && Mt.contains(t)) return Mt;
    for (let e = t.parentElement; e && e !== n.body; e = e.parentElement) {
      const t = getComputedStyle(e).overflowY;
      if (("auto" === t || "scroll" === t) && e.scrollHeight > e.clientHeight) return (Mt = e);
    }
    return null;
  }
  function Nt(t) {
    let e = 0;
    for (const s of n.querySelectorAll('li[id^="chat-messages-"]')) {
      const n = /^chat-messages-(\d+)-(\d+)$/.exec(s.id);
      if (!n || n[1] === n[2]) continue;
      const a = y.ch.get(n[1]),
        o = a && a.msgs.get(n[2]),
        i = A(n[1], a ? a.g : t && t.g),
        c = y.cfg.marks && i ? (y.cfg.mode ? (o ? (J(o.a) ? "y" : "x") : y.cfg.paused ? "" : "n") : "x") : "";
      ("n" === c && t && n[1] === t.c && e++,
        (s.getAttribute("data-ddvx") || "") !== c &&
          (c ? s.setAttribute("data-ddvx", c) : s.removeAttribute("data-ddvx")));
    }
    Ot !== e && ((Ot = e), (Vt.l = !0));
  }
  const Tt = (t) => {
    for (let e = t; e && e !== n.body; e = e.parentElement) {
      const t = getComputedStyle(e);
      if ("none" === t.display || "hidden" === t.visibility || "0" === t.opacity) return !1;
    }
    return !0;
  };
  function Zt(t) {
    const n = t.getBoundingClientRect(),
      e = t.closest("li") || t.parentElement;
    let s = 1 / 0;
    if (e && n.width)
      for (const a of e.querySelectorAll('[role="button"],button')) {
        if (a.contains(t)) continue;
        const e = a.getBoundingClientRect();
        e.width &&
          e.left > n.left + n.width / 2 &&
          e.left < n.right - 2 &&
          e.top < n.bottom &&
          e.bottom > n.top &&
          Tt(a) &&
          (s = Math.min(s, e.left));
      }
    const a = s === 1 / 0 ? "" : Math.round(n.right - s + 4) + "px";
    t.style.getPropertyValue("--ddvx-r") !== a &&
      (a ? t.style.setProperty("--ddvx-r", a) : t.style.removeProperty("--ddvx-r"));
  }
  let Jt = null;
  function At(t) {
    const n = t.target,
      e = n.closest && (n.closest("li") || n.closest("[data-list-item-id]"));
    if (e === Jt) return;
    const s = Jt;
    ((Jt = e),
      setTimeout(() => {
        for (const t of [s, e])
          t &&
            t.isConnected &&
            [...(t.matches("a[data-ddvx-b]") ? [t] : []), ...t.querySelectorAll("a[data-ddvx-b]")].forEach(
              Zt,
            );
      }, 40));
  }
  function qt() {
    for (const t of n.querySelectorAll('a[href^="/channels/"]')) {
      const n = /^\/channels\/(@me|\d+)\/(\d+)$/.exec(t.getAttribute("href") || "");
      if (!n || Q(t)) continue;
      const e = y.ch.get(n[2]);
      if (e) {
        const s = _(t);
        (s && e.n !== s && ((e.n = s), (e.l = !0)),
          e.g || ((e.g = n[1]), (e.k = "@me" === n[1] ? "dm" : "guild")));
      }
      let s = "",
        a = "";
      (y.cfg.badges &&
        (A(n[2], n[1])
          ? ((a = U(e)),
            (s = "c" === a ? "\u2713 " + m(e.msgs.size) : "p" === a ? "\u25d0 " + m(e.msgs.size) : "\u2013"))
          : ((s = "\u2298"), (a = "b"))),
        (t.getAttribute("data-ddvx-b") || "") !== s &&
          (s
            ? (t.setAttribute("data-ddvx-b", s), t.setAttribute("data-ddvx-s", a))
            : (t.removeAttribute("data-ddvx-b"),
              t.removeAttribute("data-ddvx-s"),
              t.style.removeProperty("--ddvx-r"))),
        s && Zt(t));
    }
  }
  const Bt = (t) => !!t && !!n.getElementById(`chat-messages-${t}-${t}`);
  let Rt = null;
  const Pt = {
      on: !1,
      cid: null,
      msg: "",
      nav: !1,
      v: 0,
      M: 0,
      $: 0,
      S: !1,
      fix: null,
      U: 0,
      N: {},
      empty: !1,
    },
    zt = [
      [600, "Slow"],
      [1500, "Normal"],
      [3e3, "Fast"],
      [6e3, "Very fast"],
    ];
  function It(t) {
    if (!Pt.on) return;
    ((Pt.on = !1), (Pt.nav = !1));
    const n = jt.au;
    ((Pt.msg = n[t] || "Stopped"), on(Pt.msg), (Vt.l = !0));
  }
  async function Lt(t, n, e) {
    const s = e + ":" + (t || "root");
    if (((Pt.N[s] = (Pt.N[s] || 0) + 1), Pt.N[s] > 3)) return (It("stuck"), !1);
    ((Pt.nav = !0),
      (Pt.msg = t ? "Jumping to the next gap\u2026" : "Loading the latest messages\u2026"),
      (Vt.l = !0));
    try {
      await St(Pt.cid, t, n);
    } finally {
      ((Pt.nav = !1), (Pt.M = 0), (Pt.v = performance.now()));
    }
    return !0;
  }
  async function Yt(t) {
    const n = O(Pt.cid);
    if ("c" === U(n)) return (It("complete"), "stop");
    const e = kt(Pt.cid);
    if (!e.length)
      return Pt.empty
        ? (It("nothing"), "stop")
        : ((Pt.empty = !0), await Lt(null, !0, "empty"), Pt.on ? "wait" : "stop");
    const s = e[0];
    if (!n.msgs.has(s)) return (F(Pt.cid, n.g, !0), n.msgs.has(s) ? "go" : (It("cache"), "stop"));
    const a = Z(n, s);
    if (!a) return "go";
    if (0n === a[0]) {
      const t = Dt(n);
      return t
        ? ((Pt.msg = "Beginning reached, filling the next gap\u2026"),
          await Lt(t.mid, !t.mid, "gap"),
          Pt.on ? "wait" : "stop")
        : (It("complete"), "stop");
    }
    if (y.cfg.skip) {
      const t = T(n, a[0]);
      if (t && t !== s && l(t, s) < 0 && !e.includes(t))
        return (
          (Pt.msg = "Skipping a covered stretch\u2026"),
          await Lt(t, !1, "skip"),
          Pt.on ? "wait" : "stop"
        );
    }
    return ((Pt.msg = `Scrolling up\u2026 back to ${h(c(s))}`), "go");
  }
  async function Et(t) {
    const n = O(Pt.cid),
      e = kt(Pt.cid)[0];
    if (e && n.msgs.has(e) && Bt(Pt.cid)) {
      const t = Z(n, e);
      return (
        t && 0n !== t[0] && (M(n, 0n, BigInt(e) - 1n), (n.banner = BigInt(e)), (n.l = !0)),
        void (Pt.M = 0)
      );
    }
    return Pt.$ < 3
      ? (Pt.$++,
        (Pt.msg = "Waiting for Discord\u2026"),
        (Vt.l = !0),
        (t.scrollTop = 600),
        await a(400),
        (t.scrollTop = 0),
        void (Pt.M = performance.now()))
      : !Pt.S && e
        ? ((Pt.S = !0), (Pt.$ = 0), void (await Lt(e, !0, "stall")))
        : void It("stalled");
  }
  const jt = await (async () =>
      JSON.parse(
        await new Response(
          new Blob([Uint8Array.from(atob("__TEXT__"), (t) => t.charCodeAt(0))])
            .stream()
            .pipeThrough(new DecompressionStream("deflate-raw")),
        ).text(),
      ))(),
    Wt = [
      ["standalone:all", "Archive \xb7 everyone"],
      ["standalone:self", "Archive \xb7 only me"],
      ["integrated:others", "Companion \xb7 others only"],
    ],
    Xt = () => (y.cfg.mode ? y.cfg.mode + ":" + ("integrated" === y.cfg.mode ? "others" : y.cfg.scope) : ""),
    Gt = (t) => {
      const [n, e] = t.split(":");
      ((y.cfg.mode = n || null), (y.cfg.scope = "others" === e ? "all" : e || "all"), (S = !0), (Vt.l = !0));
    },
    Ht = (t, n) => {
      const e = y.av.get(t);
      return e && e.b
        ? (e.url || (e.url = URL.createObjectURL(e.b)),
          `<div class="av" style="background-image:url(${e.url})"></div>`)
        : `<div class="av">${u([...String(n || "?")][0].toUpperCase())}</div>`;
    };
  let Ft, Kt, Qt;
  const Vt = {
    t: "cap",
    l: !0,
    T: 0,
    mount() {
      const t = n.createElement("style");
      ((t.id = "ddvx-marks"),
        (t.textContent = jt.mk),
        n.head.append(t),
        (Ft = n.createElement("div")),
        (Ft.id = "ddvx-host"),
        (Ft.style.cssText = "position:fixed;z-index:2147483000;top:64px;right:16px"),
        n.body.append(Ft),
        (Kt = Ft.attachShadow({ mode: "open" })),
        (Qt = (t) => Kt.querySelector(t)),
        (Kt.innerHTML = `<style>${jt.css}</style><div class="pn" id="p"><div class="hd" id="hd"><span class="dot"></span><b>Discord Capture</b><span class="mu sm" id="hst"></span><span class="sp"></span><button class="ib" data-a="min" title="Minimize">\u2013</button></div>\n<div class="tabs">${[
          ["cap", "Capture"],
          ["chs", "Channels"],
          ["flt", "Filters"],
          ["dat", "Data"],
        ]
          .map(([t, n]) => `<button data-t="${t}">${n}</button>`)
          .join(
            "",
          )}</div>\n<div class="bd" id="bd"></div><div class="md" id="md" hidden></div><div class="toast" id="toast" hidden></div></div>\n<div class="pill" id="pill" hidden title="Click to open, drag to move"></div>`),
        Kt.addEventListener("click", (t) => this.click(t)),
        Kt.addEventListener("change", (t) => this.change(t)),
        Kt.addEventListener("input", (t) => this.input(t)),
        Kt.addEventListener("keydown", (t) => {
          (t.stopPropagation(),
            "Enter" === t.key && t.target.dataset.enter && this.Z(t.target.dataset.enter));
        }));
      for (const t of ["keyup", "keypress", "paste", "copy", "cut"])
        Kt.addEventListener(t, (t) => t.stopPropagation());
      (this.J(), this.tab("cap"));
    },
    A() {
      ((Qt("#p").hidden = !!y.cfg.min), (Qt("#pill").hidden = !y.cfg.min), this.q());
    },
    q(t) {
      const n = y.cfg.anc || (y.cfg.anc = { r: 16, t: 64 });
      (t &&
        ((n.r = Math.min(n.r, Math.max(8, innerWidth - 392))),
        innerHeight - n.t < 440 && (n.t = Math.max(8, innerHeight - 692))),
        (n.r = Math.max(0, Math.min(innerWidth - 60, n.r))),
        (n.t = Math.max(0, Math.min(innerHeight - 44, n.t))),
        (Ft.style.left = "auto"),
        (Ft.style.right = n.r + "px"),
        (Ft.style.top = n.t + "px"),
        (Qt("#p").style.maxHeight = Math.max(240, Math.min(680, innerHeight - n.t - 12)) + "px"));
    },
    J() {
      const n = (t, n) => {
        let e = null;
        (t.addEventListener("pointerdown", (n) => {
          if (0 !== n.button || n.target.closest("button")) return;
          const s = Ft.getBoundingClientRect();
          ((e = { x: n.clientX, y: n.clientY, r: innerWidth - s.right, t: s.top, moved: !1 }),
            t.setPointerCapture(n.pointerId));
        }),
          t.addEventListener("pointermove", (t) => {
            if (!e) return;
            const n = t.clientX - e.x,
              s = t.clientY - e.y;
            (!e.moved && Math.abs(n) + Math.abs(s) < 5) ||
              ((e.moved = !0), (y.cfg.anc = { r: e.r - n, t: e.t + s }), this.q());
          }),
          t.addEventListener("pointerup", () => {
            if (!e) return;
            const t = e.moved;
            ((e = null), t ? (S = !0) : n && n());
          }),
          t.addEventListener("pointercancel", () => {
            e = null;
          }));
      };
      (n(Qt("#hd")),
        n(Qt("#pill"), () => this.min(!1)),
        t.addEventListener("resize", (this.B = () => this.q())));
    },
    min(t) {
      ((y.cfg.min = !!t),
        (Qt("#p").hidden = !!t),
        (Qt("#pill").hidden = !t),
        this.q(!t),
        (S = !0),
        (this.l = !0),
        this.refresh(!0));
    },
    tab(t) {
      ((this.t = t),
        Kt.querySelectorAll(".tabs button").forEach((n) => n.classList.toggle("on", n.dataset.t === t)),
        (Qt("#bd").innerHTML =
          "cap" === t
            ? `<h4>You</h4><div id="me"></div><h4>Mode</h4><div class="row"><select id="mode" style="flex:1"><option value=""${y.cfg.mode ? " disabled" : " selected"}>Choose a mode\u2026</option>${Wt.map(([t, n]) => `<option value="${t}"${Xt() === t ? " selected" : ""}>${n}</option>`).join("")}</select></div><div class="mu sm" id="mdesc"></div><div class="row"><label class="ck" title="Nothing new is captured while this is ticked, also after a reload. Exports, checkpoints and imports still work."><input type="checkbox" id="pause"${y.cfg.paused ? " checked" : ""}>Pause capturing</label></div>\n<h4>This channel</h4><div class="card" id="cur"></div>\n<div class="row"><label class="l">Pace</label><select id="pace">${zt.map(([t, n]) => `<option value="${t}"${y.cfg.pace == t ? " selected" : ""}>${n}</option>`).join("")}</select><label class="ck" title="When auto-scrolling, jump over stretches that are already captured"><input type="checkbox" id="skip"${y.cfg.skip ? " checked" : ""}>Skip covered parts</label></div>\n<h4>Total</h4><div id="tot" class="sm"></div>`
            : "chs" === t
              ? '<input id="chq" placeholder="Filter channels\u2026" style="width:100%"><div class="chl" id="chl" style="margin-top:8px"></div>'
              : "flt" === t
                ? this.P()
                : this.I()),
        (this.l = !0),
        this.refresh(!0));
    },
    refresh(t) {
      if (!Ft) return;
      const n = Date.now();
      if (!t && !this.l && n - this.T < 2e3) return;
      ((this.l = !1), (this.T = n));
      const e = K(),
        s = e && y.ch.get(e.c),
        a = U(s);
      ((Qt("#pill").innerHTML = y.cfg.mode
        ? `<span class="st ${a}">${s ? ("c" === a ? "\u2713 " : "\u25d0 ") + m(s.msgs.size) : "\u2013"}</span>Discord Capture${Pt.on ? " \xb7 scrolling\u2026" : y.cfg.paused ? '<span class="wa">Paused</span>' : ""}`
        : '<span class="st p">!</span>Choose a mode'),
        (Qt("#hst").textContent = Pt.on ? "\xb7 auto" : y.cfg.paused ? "\xb7 paused" : ""),
        Qt("#hd").classList.toggle("pz", !!y.cfg.paused),
        y.cfg.min ||
          ("cap" === this.t
            ? ((Qt("#me").innerHTML = this.L()),
              (Qt("#cur").innerHTML = this.Y(e)),
              (Qt("#tot").innerHTML = this.j()),
              (Qt("#mdesc").textContent = this.W()),
              (Qt("#pause").checked = !!y.cfg.paused),
              (Qt("#pause").disabled = !y.cfg.mode))
            : "chs" === this.t
              ? (Qt("#chl").innerHTML = this.X())
              : "dat" === this.t && Qt("#dsum") && (Qt("#dsum").innerHTML = this.G())));
    },
    W: () => (y.cfg.mode ? jt.md[Xt()] : "Nothing is captured until you choose a mode."),
    L() {
      if (!y.me)
        return `<div class="me"><div class="av">?</div><div class="t"><b>Not detected yet</b><span class="mu sm">${y.o ? "Default avatar, so your ID can\u2019t be read from it. " : ""}Pick yourself once you have some captured messages.</span></div><button class="g" data-a="pickme">Pick</button></div>`;
      const t = y.users.get(y.me.id) || {},
        n = t.n || t.u || y.o || "You",
        e =
          {
            avatar: "from your avatar",
            name: "matched by name",
            picked: "picked by you",
            manual: "entered by you",
            import: "from an imported file",
          }[y.me.src] || "";
      return `<div class="me">${Ht(y.me.id, n)}<div class="t"><b>${u(n)}${t.u ? ` <span class="mu">@${u(t.u)}</span>` : ""}</b><span class="mu sm">${u(y.me.id)} \xb7 ${e}</span></div><button class="g" data-a="pickme" title="Not you? Pick another account">Change</button></div>`;
    },
    Y(t) {
      if (!t) return '<div class="mu">Open a channel or DM to see its capture status.</div>';
      const n = y.ch.get(t.c),
        e = A(t.c, t.g),
        s = n ? null : tt(t),
        a = n
          ? at(n)
          : "@me" === t.g
            ? "@" + (s ? s[0] : "Direct message")
            : "#" + (s ? s[0] : "channel") + " \xb7 " + st(t.g);
      if (!e)
        return `<div class="ttl">${u(a)}</div><div class="mu sm" style="margin-top:4px"><span class="st b">EXCLUDED</span> This channel is excluded by your filters and isn\u2019t captured.</div>`;
      const o = U(n),
        i = { c: "COMPLETE", p: "PARTIAL", n: "NOT SCANNED" }[o];
      let r = `<div class="ttl">${u(a)}</div><div class="sm" style="margin-top:4px"><span class="st ${o}">${i}</span> ${n ? `${f(n.msgs.size)} messages stored` + (y.cfg.mode ? ` \xb7 ${f(this.H(n))} go into the export` : "") : "Nothing captured yet"}</div>`;
      if (n && n.R.length) {
        const t = n.R.slice(-6)
            .reverse()
            .map(
              ([t, e]) =>
                `<li><i class="ok">\u25a0</i>${0n === t ? "Beginning" : v(c(t))} \u2192 ${n.pres && e >= n.pres ? "present (as of " + v(c(n.pres)) + ")" : v(c(e))}</li>`,
            ),
          e = N(n);
        if (
          ((r += `<ul class="cv">${t.join("")}${n.R.length > 6 ? `<li class="mu"><i></i>+${n.R.length - 6} older stretches</li>` : ""}</ul>`),
          e.length)
        ) {
          const t = e[e.length - 1];
          r += `<div class="sm gp" style="margin-top:4px">${e.length} gap${e.length > 1 ? "s" : ""} \xb7 newest: ${0n === t[0] ? "beginning" : v(c(t[0]))} \u2192 ${null === t[1] ? "present" : v(c(t[1]))}</div>`;
        }
      }
      y.cfg.mode
        ? y.cfg.paused
          ? (r += `<div class="sm wa" style="margin-top:4px">Paused: nothing new is captured until you untick Pause capturing.</div>`)
          : Ot &&
            (r += `<div class="sm wa" style="margin-top:4px">${p(Ot, "message")} on screen came from Discord\u2019s cache and couldn\u2019t be read${null === W ? " (Discord\u2019s data couldn\u2019t be read)" : ""}. Reload the page (F5), click the bookmarklet, then open this channel.</div>`)
        : (r += `<div class="sm wa" style="margin-top:4px">Skipped: choose a mode above to start capturing.${y.skipped ? ` ${p(y.skipped, "page")} skipped so far.` : ""}</div>`);
      const l = "c" === o;
      return (
        (r += `<div class="btns"><button class="${Pt.on ? "d" : "b"}" data-a="au"${(!l && recording()) || Pt.on ? "" : " disabled"}>${Pt.on ? "\u25a0 Stop" : "\u25b2 Auto-scroll"}</button><button class="g" data-a="resume" title="Jump to the edge of the newest gap"${l || !recording() ? " disabled" : ""}>\u21aa Resume</button><button class="g" data-a="copyres" title="Copy a link to the edge of the newest gap"${n && !l && y.cfg.mode ? "" : " disabled"}>\u29c9 Link</button></div>`),
        (Pt.on || Pt.msg) && (r += `<div class="au">${u(Pt.msg)}</div>`),
        r
      );
    },
    F: new Map(),
    H(t) {
      const n =
          t.msgs.size + "|" + JSON.stringify(y.cfg.f.users) + y.cfg.mode + y.cfg.scope + (y.me && y.me.id),
        e = this.F.get(t.id);
      if (e && e.k === n) return e.n;
      let s = 0;
      for (const n of t.msgs.values()) J(n.a) && s++;
      return (this.F.set(t.id, { k: n, n: s }), s);
    },
    j() {
      let t = 0,
        n = 0,
        e = 0;
      for (const s of y.ch.values()) {
        const a = U(s);
        ("c" === a ? t++ : "p" === a && n++, (e += s.msgs.size));
      }
      return `${p(y.ch.size, "channel")} (<span class="ok">${t} complete</span>, <span class="wa">${n} partial</span>) \xb7 ${p(e, "message")} \xb7 ${p(y.users.size, "person", "people")} \xb7 ${p(y.av.size, "avatar")}<div class="mu" style="margin-top:3px">${ut.d ? (y.cfg.autosave ? (D ? "Autosaved " + new Date(D).toLocaleTimeString() : "Autosave on") : "Autosave is off") : '<span class="er">Autosave unavailable in this browser. Use checkpoints.</span>'}</div>`;
    },
    X() {
      const t = (K() || {}).c,
        n = ((Qt("#chq") && Qt("#chq").value) || "").toLowerCase().trim(),
        e = [...y.ch.values()]
          .filter((t) => !n || (at(t) + " " + t.id).toLowerCase().includes(n))
          .sort((t, n) => n.upd - t.upd);
      return e.length
        ? e
            .slice(0, 300)
            .map((n) => {
              const e = A(n.id, n.g) ? U(n) : "b",
                s = "p" === e ? N(n).length : 0,
                a = n.R.length
                  ? `${0n === n.R[0][0] ? "beginning" : h(c(n.R[0][0]))} \u2192 ${n.pres && n.R[n.R.length - 1][1] >= n.pres ? "present" : h(c(n.R[n.R.length - 1][1]))}`
                  : "";
              return `<div class="it"><span class="st ${e}">${{ c: "\u2713", p: "\u25d0", n: "\u2013", b: "\u2298" }[e]}</span><div class="x"><div class="ttl" title="${u(at(n))}">${u(at(n))}</div><div class="mu sm">${f(n.msgs.size)} msgs${s ? ` \xb7 <span class="gp">${s} gap${s > 1 ? "s" : ""}</span>` : ""}${a ? " \xb7 " + a : ""}</div></div><button class="g" data-a="open:${n.id}" title="Open">\u2197</button>${"p" === e || "n" === e ? `<button class="g" data-a="res:${n.id}" title="Resume at the newest gap">\u21aa</button>` : ""}<button class="g" data-a="del:${n.id}"${n.id === t ? ' disabled title="Leave this channel to delete its data"' : ' title="Delete this channel\u2019s captured data"'}>\xd7</button></div>`;
            })
            .join("") +
            (e.length > 300 ? `<div class="mu sm">+${e.length - 300} more, use the filter</div>` : "")
        : `<div class="mu" style="padding:10px 4px">${y.ch.size ? "No channel matches." : "No channels captured yet. Open a channel and scroll, or press Auto-scroll."}</div>`;
    },
    P() {
      const t = (t, n, e) => {
        const s = y.cfg.f[t];
        return `<div class="fl"><div class="row" style="margin-top:0"><b style="flex:1">${n}</b><select data-fm="${t}">${[
          ["off", "Off"],
          ["block", "Exclude listed"],
          ["allow", "Only listed"],
        ]
          .map(([t, n]) => `<option value="${t}"${s.m === t ? " selected" : ""}>${n}</option>`)
          .join(
            "",
          )}</select></div>${e ? `<div class="mu sm">${e}</div>` : ""}\n<div style="margin-top:6px">${s.ids.map((n) => `<span class="chip" title="${u(n)}"><span>${u(((n) => ("users" === t ? et(n) : st(n)))(n))}</span><button data-a="frm:${t}:${u(n)}" title="Remove">\xd7</button></span>`).join("") || '<span class="mu sm">Empty list</span>'}</div>\n<div class="row"><input id="fi-${t}" placeholder="${"servers" === t ? "Server ID" : "User ID"}" data-enter="fadd:${t}" style="flex:1;min-width:120px"><button class="g" data-a="fadd:${t}">Add</button>${"users" === t ? '<button class="g" data-a="fpick">Pick\u2026</button>' : `<button class="g" data-a="fcur:${t}">Add current</button>`}</div></div>`;
      };
      return `${jt.fi}\n${t("servers", "Servers", "Use @me for all direct messages.")}${t("users", "Users", "")}`;
    },
    I: () =>
      jt.dat.replace(/data-opt="(\w+)"/g, (t, n) => t + (y.cfg[n] ? " checked" : "")) +
      jt.help +
      `<div class="mu sm" style="margin-top:10px">Discord Capture ${s}</div>`,
    G() {
      if (!y.cfg.mode) return '<span class="wa">Choose a mode on the Capture tab first.</span>';
      let t = 0,
        n = 0;
      const e = new Set();
      for (const e of y.ch.values()) {
        if (!A(e.id, e.g)) continue;
        const s = this.H(e);
        s && (n++, (t += s));
      }
      for (const t of y.ch.values()) if (A(t.id, t.g)) for (const n of t.msgs.values()) J(n.a) && e.add(n.a);
      return `<b>${Wt.find((t) => t[0] === Xt())[1]}</b>: ${p(t, "message")} from ${p(e.size, "person", "people")} in ${p(n, "channel")}.${q() && !y.me ? ' <span class="wa">You\u2019ll be asked who you are.</span>' : ""}`;
    },
    click(t) {
      const n = t.target.closest("[data-t],[data-a]");
      if (n) return n.dataset.t ? this.tab(n.dataset.t) : void this.Z(n.dataset.a, n);
    },
    async Z(t, s) {
      const o = t.indexOf(":"),
        i = o < 0 ? t : t.slice(0, o),
        c = o < 0 ? "" : t.slice(o + 1);
      if ("min" === i) this.min(!0);
      else if ("au" === i)
        Pt.on
          ? It("manual")
          : (function () {
              const t = K();
              if (!t) return on("Open a channel or DM first");
              if (!y.cfg.mode) return on("Choose a mode first");
              if (y.cfg.paused) return on("Capturing is paused. Untick Pause capturing first.");
              if (!A(t.c, t.g)) return on("This channel is excluded by your filters");
              const n = O(t.c);
              if ((n.g || (n.g = t.g), "c" === U(n))) return on("This channel is already complete");
              (Object.assign(Pt, {
                on: !0,
                cid: t.c,
                msg: "Starting\u2026",
                nav: !1,
                v: performance.now(),
                M: 0,
                $: 0,
                S: !1,
                fix: null,
                U: 0,
                N: {},
                empty: !1,
              }),
                (Vt.l = !0),
                (async function () {
                  let t = performance.now(),
                    n = 0;
                  for (; Pt.on && !y.off && (await a(40), Pt.on);) {
                    const e = performance.now(),
                      s = Math.min(250, e - t);
                    if (((t = e), Pt.nav)) continue;
                    const a = K();
                    if (!a || a.c !== Pt.cid) {
                      It("c" === U(y.ch.get(Pt.cid)) ? "complete" : "left");
                      break;
                    }
                    const o = Ut();
                    if (o) {
                      if (e - n > 450) {
                        let s;
                        n = e;
                        try {
                          s = await Yt();
                        } catch (t) {
                          s = "go";
                        }
                        if ("stop" === s) break;
                        if ("wait" === s) {
                          t = performance.now();
                          continue;
                        }
                      }
                      o.scrollTop > 1
                        ? ((o.scrollTop = Math.max(0, o.scrollTop - (y.cfg.pace * s) / 1e3)), (Pt.M = 0))
                        : Pt.M
                          ? e - Pt.M > 5e3 && e - Pt.v > 5e3 && (await Et(o), (t = performance.now()))
                          : (Pt.M = e);
                    }
                  }
                })());
            })();
      else if ("resume" === i) {
        const t = K();
        t && ((O(t.c).g = O(t.c).g || t.g), Ct(t.c));
      } else if ("copyres" === i) {
        const t = K(),
          e = t && y.ch.get(t.c),
          s = e && Dt(e);
        s &&
          (function (t) {
            const e = () => on("Link copied");
            function s() {
              const s = n.createElement("textarea");
              ((s.value = t), (s.style.cssText = "position:fixed;opacity:0"), n.body.append(s), s.select());
              try {
                (n.execCommand("copy"), e());
              } catch (n) {
                on(t);
              }
              s.remove();
            }
            navigator.clipboard && navigator.clipboard.writeText
              ? navigator.clipboard.writeText(t).then(e, () => s())
              : s();
          })(((t, n) => `https://discord.com/channels/${t.g}/${t.id}` + (n ? "/" + n : ""))(e, s.mid));
      } else if ("pickme" === i) ln();
      else if ("open" === i) {
        const t = y.ch.get(c);
        t && t.g ? xt(`/channels/${t.g}/${t.id}`, t.id) : on("Unknown server for this channel");
      } else if ("res" === i) Ct(c);
      else if ("del" === i) {
        const t = y.ch.get(c);
        if (c === (K() || {}).c) return on("Leave this channel to delete its data");
        t &&
          "del" ===
            (await en(
              `<p>Delete the captured data for <b>${u(at(t))}</b> (${f(t.msgs.size)} messages)?</p>`,
              [
                ["del", "Delete"],
                ["no", "Cancel"],
              ],
            )) &&
          (y.ch.delete(c),
          delete H[c],
          ut.d && ut.del("ch", c).catch((t) => {}),
          prune(),
          (this.l = !0),
          this.refresh(!0),
          on("Channel data deleted"));
      } else if ("fadd" === i) {
        const t = (Qt("#fi-" + c).value || "").trim();
        if (!/^(\d{15,}|@me)$/.test(t) || ("@me" === t && "servers" !== c)) return on("Enter a valid ID");
        _t(c, t);
      } else if ("fcur" === i) {
        const t = K();
        if (!t) return on("Open a channel first");
        _t("servers", t.g);
      } else if ("frm" === i) {
        const t = c.indexOf(":"),
          n = c.slice(0, t),
          e = c.slice(t + 1),
          s = y.cfg.f[n];
        ((s.ids = s.ids.filter((t) => t !== e)), (S = !0), this.tab("flt"));
      } else if ("fpick" === i) {
        const t = await rn("Add a user to the list");
        t && _t("users", t);
      } else
        "exp" === i
          ? bt(!1)
          : "ckpt" === i
            ? bt(!0)
            : "imp" === i
              ? Qt("#impf").click()
              : "clear" === i
                ? "clr" ===
                    (await en(jt.clear, [
                      ["clr", "Clear everything"],
                      ["no", "Cancel"],
                    ])) &&
                  (async function () {
                    (It("manual"), (y.D = !0), await w(() => !y.C, 5e3));
                    try {
                      ut.d && (await ut.clear());
                    } catch (t) {}
                    (await hn(!0), e("All saved capture data was cleared and Discord Capture was closed"));
                  })()
                : "exit" === i
                  ? hn()
                  : "md" === i && this.md.res && this.md.res(c);
    },
    change(t) {
      const n = t.target;
      if ("mode" === n.id) (Gt(n.value), this.refresh(!0));
      else if ("pause" === n.id)
        ((y.cfg.paused = n.checked),
          (S = !0),
          n.checked && It("paused"),
          on(n.checked ? "Capturing paused" : "Capturing resumed"),
          (this.l = !0),
          mn());
      else if ("pace" === n.id) ((y.cfg.pace = +n.value), (S = !0));
      else if ("skip" === n.id) ((y.cfg.skip = n.checked), (S = !0));
      else if (n.dataset.fm) ((y.cfg.f[n.dataset.fm].m = n.value), (S = !0), (this.l = !0));
      else if (n.dataset.opt)
        ((y.cfg[n.dataset.opt] = n.checked),
          (S = !0),
          "autosave" === n.dataset.opt && n.checked && y.ch.forEach((t) => (t.l = !0)),
          (this.l = !0),
          Nt(K()),
          qt());
      else if ("impf" === n.id) {
        const t = [...n.files];
        ((n.value = ""),
          t.length &&
            (async function (t) {
              let n = 0,
                e = 0;
              for (const s of t) {
                sn("Reading " + s.name + "\u2026");
                try {
                  const t = await wt(s),
                    a = t.get("manifest.json");
                  if (!a) throw new Error("no manifest.json");
                  const i = JSON.parse(await a.text());
                  if ("ddv-capture" !== i.format) throw new Error("not a Discord Capture file");
                  if (i.me && i.me.id && y.me && y.me.id !== i.me.id) {
                    if (
                      (an(),
                      "go" !==
                        (await en(
                          "<p>This file was captured by a different account than the one detected here.</p>",
                          [
                            ["go", "Merge anyway"],
                            ["no", "Skip file"],
                          ],
                        )))
                    )
                      continue;
                    sn("Reading " + s.name + "\u2026");
                  }
                  const c = t.get("users.json") ? JSON.parse(await t.get("users.json").text()) : {};
                  for (const [n, e] of Object.entries(c)) {
                    /* someone already known only gets their blanks filled in (your own username is blank at first) */
                    const s = y.users.get(n) || { u: null, n: null, av: null };
                    (y.users.has(n) || (y.users.set(n, s), (x = !0)),
                      !s.u && e.username && ((s.u = e.username), (x = !0)),
                      !s.n && e.global_name && ((s.n = e.global_name), (x = !0)),
                      !s.bot && e.bot && ((s.bot = !0), (x = !0)));
                    if (e.avatar && t.get(e.avatar) && !y.av.has(n)) {
                      const s = { h: "imported", b: await t.get(e.avatar).blob("image/png") };
                      (y.av.set(n, s), ut.d && ut.put("av", n, s).catch(() => {}));
                    }
                  }
                  for (const [t, n] of Object.entries(i.guilds || {}))
                    n && n.name && !y.guilds.get(t) && (y.guilds.set(t, n.name), ($ = !0));
                  for (const [s, a] of Object.entries(i.channels || {})) {
                    const c = O(s);
                    if (
                      ((c.g = c.g || a.guildId || ("dm" === a.kind ? "@me" : null)),
                      (c.k = c.k || a.kind),
                      c.n || !a.name || /^channel \d+$/.test(a.name) || (c.n = a.name),
                      a.file && t.get(a.file))
                    ) {
                      const e = JSON.parse(await t.get(a.file).text());
                      for (const t of e.messages || []) c.msgs.has(t.id) || (c.msgs.set(t.id, t), n++);
                      c.i = null;
                    }
                    if (!i.filtered) {
                      for (const [t, n] of a.coverage || []) M(c, BigInt(t), BigInt(n));
                      a.present && (c.pres = d(c.pres, BigInt(a.present)));
                    }
                    ((c.l = !0), (c.upd = Math.max(c.upd, Date.now())), e++, await o());
                  }
                  if ("checkpoint" === i.kind && t.get("state.json")) {
                    const n = JSON.parse(await t.get("state.json").text());
                    if ((!y.me && n.me && (y.me = n.me), !y.cfg.mode && n.cfg)) {
                      const t = b();
                      ((y.cfg = {
                        ...t,
                        ...n.cfg,
                        f: { ...t.f, ...(n.cfg.f || {}) },
                        anc: y.cfg.anc,
                        min: y.cfg.min,
                        paused: y.cfg.paused,
                      }),
                        delete y.cfg.f.channels);
                    }
                    S = !0;
                  }
                  !y.me && i.me && i.me.id && ((y.me = { id: i.me.id, src: "import" }), (S = !0));
                } catch (t) {
                  (an(), on("Could not import " + s.name + ": " + ((t && t.message) || t)));
                }
              }
              (an(),
                prune(),
                (Vt.l = !0),
                Vt.tab(Vt.t),
                await ht(),
                e && on(`Imported ${f(n)} new messages across ${f(e)} channels`));
            })(t));
      }
    },
    input(t) {
      "chq" === t.target.id
        ? (Qt("#chl").innerHTML = this.X())
        : "mq" === t.target.id && this.md.filter && this.md.filter(t.target.value);
    },
    md: {},
  };
  function _t(t, n) {
    const e = y.cfg.f[t];
    (e.ids.includes(n) || e.ids.push(n),
      "off" === e.m && (e.m = "block"),
      (S = !0),
      Vt.tab("flt"),
      (Vt.l = !0));
  }
  function tn(t, n = !0) {
    const e = Qt("#md");
    ((e.innerHTML = `<div class="mc">${t}</div>`),
      (e.hidden = !1),
      (e.onclick = n
        ? (t) => {
            t.target === e && Vt.Z("md:");
          }
        : null));
  }
  function nn() {
    const t = Qt("#md");
    (t && ((t.hidden = !0), (t.innerHTML = "")), (Vt.md = {}));
  }
  function en(t, n) {
    return new Promise((e) => {
      ((Vt.md = {
        res: (t) => {
          (nn(), e(t));
        },
      }),
        tn(
          t +
            `<div class="btns" style="justify-content:flex-end">${n.map(([t, n], e) => `<button class="${"del" === t || "clr" === t ? "d" : e ? "g" : "b"}" data-a="md:${t}">${n}</button>`).join("")}</div>`,
        ));
    });
  }
  function sn(t) {
    ((Vt.md = {}), tn(`<div class="spin"></div><div style="text-align:center">${u(t)}</div>`, !1));
  }
  const an = nn;
  function on(t) {
    if (y.cfg.min) return e(t);
    const n = Qt("#toast");
    n &&
      ((n.textContent = t),
      (n.hidden = !1),
      clearTimeout(on.t),
      (on.t = setTimeout(() => (n.hidden = !0), 3500)));
  }
  function cn() {
    return new Promise((t) => {
      ((Vt.md = {
        res: (n) => {
          (nn(), n && Gt(n), t(n), Vt.tab(Vt.t));
        },
      }),
        tn(jt.choose));
    });
  }
  function rn(t, n) {
    return new Promise((e) => {
      const s = (function () {
          const t = new Map();
          for (const n of y.ch.values())
            for (const e of n.msgs.values()) e.a && t.set(e.a, (t.get(e.a) || 0) + 1);
          return t;
        })(),
        a = [...y.users.keys()].filter((t) => s.has(t)).sort((t, n) => s.get(n) - s.get(t)),
        o = (t) => {
          const n = y.users.get(t) || {},
            e = n.n || n.u || t;
          return `<div class="u" data-a="md:${t}">${Ht(t, e)}<div style="min-width:0;flex:1"><div class="ttl">${u(e)}</div><div class="mu sm">${n.u ? "@" + u(n.u) + " \xb7 " : ""}${f(s.get(t) || 0)} msgs</div></div></div>`;
        },
        i = (t) => {
          t = (t || "").toLowerCase();
          const n = a.filter((n) => {
            const e = y.users.get(n) || {};
            return !t || (n + " " + (e.n || "") + " " + (e.u || "")).toLowerCase().includes(t);
          });
          Kt.querySelector("#mul").innerHTML =
            n.slice(0, 150).map(o).join("") ||
            '<div class="mu sm">Nobody captured yet. Scroll a channel where you have messages first.</div>';
        };
      ((Vt.md = {
        res: (t) => {
          (nn(), e(t || null));
        },
        filter: i,
      }),
        tn(
          `<p><b>${u(t)}</b></p>${n || ""}<div class="row"><input id="mq" placeholder="Search name or ID" style="flex:1"><button class="g" data-a="md:">Cancel</button></div><div class="ul" id="mul" style="max-height:300px;overflow:auto"></div>`,
        ),
        i(""),
        setTimeout(() => {
          const t = Kt.querySelector("#mq");
          t && t.focus();
        }, 30));
    });
  }
  async function ln() {
    const t = await rn("Which account is yours?");
    t && ((y.me = { id: t, src: "picked" }), (S = !0), (Vt.l = !0), on("Saved: this account is you"));
  }
  let dn = null,
    un = null,
    fn = 0,
    pn = null;
  function mn() {
    if (!y.off)
      try {
        const t = K(),
          e = t && t.c;
        if (
          (e !== un &&
            ((un = e),
            (Ot = 0),
            (Vt.l = !0),
            Pt.on && !Pt.nav && e !== Pt.cid && It("c" === U(y.ch.get(Pt.cid)) ? "complete" : "left")),
          t)
        ) {
          !(function (t) {
            const n = y.ch.get(t.c);
            if ("@me" !== t.g && !y.guilds.get(t.g)) {
              const n = nt(t.g);
              n && (y.guilds.set(t.g, n), ($ = !0));
            }
            if (!n) return;
            (n.g || ((n.g = t.g), (n.l = !0)), n.k || (n.k = "@me" === t.g ? "dm" : "guild"));
            const e = tt(t);
            e && (2 === e[1] ? n.n !== e[0] : !n.n) && ((n.n = e[0]), (n.l = !0));
          })(t);
          const e = new Set([t.c]);
          for (const t of n.querySelectorAll('ol[data-list-id="chat-messages"] li[id^="chat-messages-"]')) {
            const n = /^chat-messages-(\d+)-/.exec(t.id);
            n && e.add(n[1]);
          }
          if (recording())
            for (const n of e) {
              const e = (y.ch.get(n) || {}).g || t.g;
              A(n, e) && F(n, e);
            }
        }
        ((y.me && "avatar" === y.me.src && ++fn % 15 != 0) ||
          (function () {
            const t = n.querySelector('section[class*="panels"]') || n.querySelector('[class*="panels_"]');
            if (!t) return;
            let e = null,
              s = null,
              a = !1;
            for (const n of [
              ...t.querySelectorAll('[class*="avatarWrapper"] img'),
              ...t.querySelectorAll("img"),
            ]) {
              const t = n.getAttribute("src") || "",
                o =
                  /\/avatars\/(\d{15,})\/([\w]+)\./.exec(t) ||
                  /\/users\/(\d{15,})\/avatars\/([\w]+)\./.exec(t);
              if (o) {
                ((e = o[1]), (s = o[2]));
                break;
              }
              /embed\/avatars|\/assets\//.test(t) && (a = !0);
            }
            const o = t.querySelector('[class*="nameTag"], [class*="panelTitleContainer"]'),
              i = o ? (o.innerText || o.textContent || "").split("\n")[0].trim() : "";
            if ((i && (y.o = i), e))
              return (
                (y.me && y.me.id === e && "avatar" === y.me.src) ||
                  ((y.me = { id: e, src: "avatar" }), (S = !0), (Vt.l = !0)),
                y.users.has(e) || (y.users.set(e, { u: null, n: i || null, av: s }), (x = !0)),
                void lt({ id: e, avatar: s })
              );
            if (!y.me && i) {
              const t = i.toLowerCase(),
                n = [...y.users].filter(
                  ([, n]) => (n.n && n.n.toLowerCase() === t) || (n.u && n.u.toLowerCase() === t),
                );
              1 === n.length && ((y.me = { id: n[0][0], src: "name" }), (S = !0), (Vt.l = !0));
            }
          })(),
          Nt(t),
          qt(),
          (function (t) {
            if (!t) return;
            const n = y.ch.get(t.c);
            if (!n || y.cfg.paused || !Bt(t.c)) return void (Rt = null);
            const e = kt(t.c)[0];
            if (!e || !n.msgs.has(e)) return;
            const s = Z(n, e);
            if (!s || 0n === s[0]) return;
            const a = t.c + ":" + e;
            Rt === a ? (M(n, 0n, BigInt(e) - 1n), (n.banner = BigInt(e)), (n.l = !0), (Vt.l = !0)) : (Rt = a);
          })(t),
          (S || x || $ || Date.now() - C > 5e3 || [...y.ch.values()].some((t) => t.l)) && ht(),
          Vt.refresh());
      } catch (t) {}
  }
  async function hn(e) {
    (It("manual"),
      e || ((y.C = !1), await ht()),
      (y.off = !0),
      clearInterval(dn),
      (function () {
        const n = XMLHttpRequest.prototype;
        ((n.open = E.open), (n.send = E.send), E.fetch && (t.fetch = E.fetch));
      })(),
      Vt.B && t.removeEventListener("resize", Vt.B),
      pn && t.removeEventListener("pagehide", pn),
      n.removeEventListener("pointerover", At, !0),
      n.querySelectorAll("[data-ddvx]").forEach((t) => t.removeAttribute("data-ddvx")),
      n.querySelectorAll("[data-ddvx-b]").forEach((t) => {
        (t.removeAttribute("data-ddvx-b"),
          t.removeAttribute("data-ddvx-s"),
          t.style.removeProperty("--ddvx-r"));
      }));
    const s = n.getElementById("ddvx-marks");
    s && s.remove();
    for (const t of y.av.values()) t.url && URL.revokeObjectURL(t.url);
    (Ft.remove(), delete t.__DDVX);
  }
  ((t.__DDVX = {
    toggle() {
      y.off || Vt.min(!y.cfg.min);
    },
  }),
    t.addEventListener(
      "pagehide",
      (pn = () => {
        y.off || ht();
      }),
    ),
    n.addEventListener("pointerover", At, !0),
    (function () {
      const n = XMLHttpRequest.prototype;
      ((n.open = function (t, n) {
        try {
          const e = String(n);
          this.__ddvx = "GET" === String(t).toUpperCase() && z.test(e) ? e : null;
        } catch (t) {
          this.__ddvx = null;
        }
        return E.open.apply(this, arguments);
      }),
        (n.send = function () {
          if (this.__ddvx && !y.off) {
            const t = this.__ddvx,
              n = this;
            n.addEventListener("load", () => {
              try {
                if (200 !== n.status) return;
                const e = n.responseType,
                  s =
                    "json" === e
                      ? n.response
                      : "arraybuffer" === e
                        ? JSON.parse(new TextDecoder().decode(n.response))
                        : JSON.parse(n.responseText);
                I(t, s, "xhr");
              } catch (t) {}
            });
          }
          return E.send.apply(this, arguments);
        }),
        E.fetch &&
          (t.fetch = function (t, n) {
            const e = E.fetch.apply(this, arguments);
            try {
              const s = "string" == typeof t ? t : t instanceof Request ? t.url : String(t),
                a = (n && n.method) || (t instanceof Request && t.method) || "GET";
              !y.off &&
                "GET" === String(a).toUpperCase() &&
                z.test(s) &&
                e.then(
                  (t) => {
                    200 === t.status &&
                      t
                        .clone()
                        .json()
                        .then(
                          (t) => I(s, t, "fetch"),
                          (t) => {},
                        );
                  },
                  () => {},
                );
            } catch (t) {}
            return e;
          }));
    })(),
    Vt.mount(),
    (async () => {
      (await (async function () {
        try {
          await ut.open();
        } catch (t) {
          return;
        }
        performance.now();
        try {
          const t = await ut.get("kv", "cfg");
          if (t) {
            const n = {
              mode: null,
              scope: "all",
              avatars: !0,
              marks: !0,
              badges: !0,
              autosave: !0,
              pace: 1500,
              skip: !0,
              paused: !1,
              f: { users: { m: "off", ids: [] }, servers: { m: "off", ids: [] } },
              anc: null,
              min: !1,
            };
            ((y.cfg = { ...n, ...t, f: { ...n.f, ...(t.f || {}) } }), delete y.cfg.f.channels);
          }
          y.me = (await ut.get("kv", "me")) || null;
          for (const [t, n] of (await ut.get("kv", "users")) || []) y.users.set(t, n);
          for (const [t, n] of (await ut.get("kv", "guilds")) || []) y.guilds.set(t, n);
          for (const [, t] of await ut.all("ch")) mt(t).l = !1;
          for (const [t, n] of await ut.all("av")) y.av.set(t, n);
          prune();
        } catch (t) {
          y.partial = !0;
        }
      })(),
        (y.ready = !0));
      for (const [t, n, e, s] of k.splice(0))
        try {
          Y(t, n, 0, s);
        } catch (t) {}
      (Vt.A(),
        Vt.tab(Vt.t),
        (dn = setInterval(mn, 600)),
        mn(),
        y.cfg.mode
          ? on(
              `Capture is ${y.cfg.paused ? "paused" : "on"}` +
                (y.ch.size ? ` \xb7 restored ${f(y.ch.size)} channels` : ""),
            )
          : cn());
    })());
})();