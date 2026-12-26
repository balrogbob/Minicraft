#!/usr/bin/env node
// Minicraft multiplayer server (v38, stage 1). No packages needed: just Node.js 18 or newer.
//
//   node server/server.js                 serves the game at http://localhost:8080 and players join it there
//   PORT=9000 SEED=1234 node server/server.js
//
// It does two jobs on one port: it serves the game's files (so friends open http://<your address>:8080),
// and it runs a WebSocket at /mc that the game talks to. The server holds the world's seed and every block
// a player has placed or broken; each game builds the rest of the world itself from the seed. Where players
// are, what they hold and chat are passed between them. The world is saved to server/world.json (or the
// file named by DATA) every half minute and when the server stops.
//
// (E1) Admin: PASSWORD=... sets a password to join, OPS=Alex,Sam names the operators, MOTD=... a welcome
// message. Operators type /help in the game's chat to see their commands; the same commands (without the /)
// can be typed into this window. See "Running a server" in README.md.

'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = +process.env.PORT || 8080;
const ROOT = path.resolve(__dirname, '..');
const DATA = path.resolve(process.env.DATA || path.join(__dirname, 'world.json'));
const MAX_PLAYERS = +process.env.MAX_PLAYERS || 16;
const MAX_MESSAGE = 64 * 1024;
const MAX_EDITS = 2_000_000;
const WORLD_H = 256; // (above the game's world height; the game ignores anything out of range)

// ---------- the world: seed + block edits ----------
const isTide = (b) => b === 1947 || (b >= 1964 && b <= 1978); // (F10: tide water, see blocks.js)
let tideGone = false;
let world = { seed: Number.isFinite(+process.env.SEED) && process.env.SEED !== undefined ? +process.env.SEED | 0 : (Math.random() * 2 ** 31) | 0, id: crypto.randomBytes(6).toString('hex'), tall: true, villages: 2, biomes: 2, isles: 1, sea: 1, deep: 1, edits: {} }; // (tall: a v43 world; older saved ones stay classic. villages: 2, a v50 world; biomes: 2, with the new lands; isles: 1, with isles at sea; sea: 1, with the great sea; deep: 1, with the deep layer under it)
try {
  const saved = JSON.parse(fs.readFileSync(DATA, 'utf8'));
  if (Number.isFinite(saved.seed) && saved.edits && typeof saved.edits === 'object') world = { ...saved, seed: saved.seed, id: saved.id || world.id, tall: !!saved.tall, edits: saved.edits };
  // (F10) the tide is worked out by each game now, and never kept: drop what older versions kept of it
  for (const [k, b] of Object.entries(world.edits)) if (isTide(b)) { delete world.edits[k]; tideGone = true; }
  console.log(`Loaded ${DATA}: seed ${world.seed}, ${Object.keys(world.edits).length} changed blocks`);
} catch { console.log(`New world, seed ${world.seed} (it will be saved to ${DATA})`); }
let editCount = Object.keys(world.edits).length, dirty = tideGone;
// v39: the contents of things in the world, by channel and "x,y,z": chests and machines (st), sign writing
// (sign) and item frames (frame). Whoever changes one sends it; the server keeps the latest.
// (F3) and blueprint ghosts (ghost), by the corner they start from.
const KV_CHANNELS = ['st', 'sign', 'frame', 'ghost'];
const MAX_KV = 200_000, MAX_VALUE = 16 * 1024, MAX_GHOST = 60 * 1024;
world.kv = Object.fromEntries(KV_CHANNELS.map((c) => [c, world.kv?.[c] && typeof world.kv[c] === 'object' ? world.kv[c] : {}]));
// (E2) written books and music rolls, by hash (see js/writing.js)
const MAX_DOCS = 20_000;
world.docs = world.docs && typeof world.docs === 'object' ? world.docs : {};
let kvCount = KV_CHANNELS.reduce((n, c) => n + Object.keys(world.kv[c]).length, 0);
function saveWorld() {
  if (!dirty) return;
  dirty = false;
  const tmp = DATA + '.tmp';
  try { fs.writeFileSync(tmp, JSON.stringify(world)); fs.renameSync(tmp, DATA); } catch (err) { console.error('Could not save the world:', err.message); }
}
setInterval(saveWorld, 30_000).unref();
function stopServer() { saveWorld(); saveAdmin(); process.exit(0); }
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, stopServer);

// ---------- static files ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8' };
const HIDDEN = [/^\/server\//, /^\/\./, /\/\./];
const server = http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (p === '/') p = '/index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT + path.sep) || HIDDEN.some((r) => r.test(p))) { res.writeHead(404).end('Not found'); return; }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-cache' });
    if (req.method === 'HEAD') { res.end(); return; }
    fs.createReadStream(file).pipe(res);
  });
});

// ---------- WebSocket (RFC 6455, just what the game needs) ----------
const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
class Socket {
  constructor(sock) {
    this.sock = sock; this.buf = Buffer.alloc(0); this.parts = []; this.open = true;
    this.onmessage = null; this.onclose = null;
    sock.setNoDelay(true);
    sock.on('data', (d) => { this.buf = Buffer.concat([this.buf, d]); try { this.read(); } catch { this.close(1002); } });
    sock.on('close', () => this.closed());
    sock.on('error', () => this.closed());
  }
  read() {
    while (this.buf.length >= 2) {
      const b0 = this.buf[0], b1 = this.buf[1], fin = b0 & 0x80, op = b0 & 0x0f, masked = b1 & 0x80;
      let len = b1 & 0x7f, at = 2;
      if (len === 126) { if (this.buf.length < 4) return; len = this.buf.readUInt16BE(2); at = 4; }
      else if (len === 127) { if (this.buf.length < 10) return; len = Number(this.buf.readBigUInt64BE(2)); at = 10; }
      if (!masked || len > MAX_MESSAGE) { this.close(1009); return; }
      if (this.buf.length < at + 4 + len) return;
      const mask = this.buf.subarray(at, at + 4), data = Buffer.from(this.buf.subarray(at + 4, at + 4 + len));
      for (let i = 0; i < data.length; i++) data[i] ^= mask[i & 3];
      this.buf = this.buf.subarray(at + 4 + len);
      if (op === 0x8) { this.close(1000); return; }
      if (op === 0x9) { this.frame(0xA, data); continue; }
      if (op === 0xA) continue;
      if (op === 0x1 || op === 0x2 || op === 0x0) {
        this.parts.push(data);
        if (this.parts.reduce((n, p) => n + p.length, 0) > MAX_MESSAGE) { this.close(1009); return; }
        if (fin) { const msg = Buffer.concat(this.parts).toString('utf8'); this.parts = []; this.onmessage?.(msg); }
      }
    }
  }
  frame(op, data) {
    if (!this.open) return;
    const n = data.length, head = n < 126 ? Buffer.from([0x80 | op, n]) : n < 65536 ? Buffer.from([0x80 | op, 126, n >> 8, n & 255]) : Buffer.concat([Buffer.from([0x80 | op, 127]), (() => { const b = Buffer.alloc(8); b.writeBigUInt64BE(BigInt(n)); return b; })()]);
    this.sock.write(Buffer.concat([head, data]));
  }
  send(obj) { this.frame(0x1, Buffer.from(JSON.stringify(keyed(obj)))); }
  close(code = 1000) {
    if (this.open) { const b = Buffer.alloc(2); b.writeUInt16BE(code); this.frame(0x8, b); }
    this.sock.end(); this.closed();
  }
  closed() { if (!this.open) return; this.open = false; this.onclose?.(); }
}
server.on('upgrade', (req, sock) => {
  const key = req.headers['sec-websocket-key'];
  if (new URL(req.url, 'http://x').pathname !== '/mc' || !key || req.headers.upgrade?.toLowerCase() !== 'websocket') { sock.end('HTTP/1.1 400 Bad Request\r\n\r\n'); return; }
  const accept = crypto.createHash('sha1').update(key + GUID).digest('base64');
  sock.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
  join(new Socket(sock));
});

// ---------- players ----------
const players = new Map(); // id -> { ws, name, look, state }
let nextId = 1;
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
const num = (v, lo, hi) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null);
const LOOK_KEYS = ['skin', 'hair', 'shirt', 'trousers'];
// (F7) with the clothes worn: four [style, dye] (or 0), and a banner worn as a cape (each player's game checks them again)
const cleanLook = (l) => {
  const look = Object.fromEntries(LOOK_KEYS.map((k) => [k, Math.max(0, Math.min(31, (l?.[k] | 0)))]));
  if (Array.isArray(l?.clothes)) look.clothes = [0, 1, 2, 3].map((k) => { const e = l.clothes[k]; return Array.isArray(e) ? [Math.max(0, Math.min(63, e[0] | 0)), Math.max(-1, Math.min(9, e[1] | 0))] : 0; });
  if (typeof l?.cape === 'string' && l.cape.length <= 64) look.cape = l.cape;
  return look;
};
// (F8) Messages for players go as keys, for each player's game to show in its own language: tn`...` gives the English
// text (a String, so it can be used as one) with `k`, the key (the text with each ${...} as {0}, {1}...), and `v`,
// the values (another tn`` among them goes as its own key and values). keyed() turns one into { text, k, v }.
function tn(strings, ...vals) {
  let text = strings[0], k = strings[0];
  vals.forEach((x, i) => { text += String(x) + strings[i + 1]; k += `{${i}}${strings[i + 1]}`; });
  return Object.assign(new String(text), { k, v: vals.map((x) => (x instanceof String && x.k ? { k: x.k, v: x.v } : x)) });
}
const keyed = (m) => (m && m.text instanceof String ? { ...m, text: String(m.text), ...(m.text.k ? { k: m.text.k, v: m.text.v } : {}) } : m);
function others(id, msg) { for (const [pid, p] of players) if (pid !== id && p.hello) p.ws.send(msg); }
function everyone(msg) { for (const p of players.values()) if (p.hello) p.ws.send(msg); }
// The host is whoever has been here longest: their game runs the clock, the weather, things growing and the
// creatures, and tells everyone else. When they leave, the next longest takes over.
let hostId = 0;
// v39: things lying on the ground (not kept when the server stops: they'd have vanished by then anyway). Each is
// { u, s: stack, p: [x, y, z], at }. The first player to ask for one gets it.
const drops = new Map();
const DROP_LIFE = 300e3, MAX_DROPS = 600;
function cleanDrops() {
  const old = Date.now() - DROP_LIFE;
  for (const [u, d] of drops) if (d.at < old || drops.size > MAX_DROPS) drops.delete(u); else break;
}
// who's in bed: when everyone is, the night is slept through
function beds(go = false) {
  const all = [...players.values()].filter((p) => p.hello), n = all.filter((p) => p.bed).length;
  if (n && n === all.length) { go = true; for (const p of all) p.bed = false; }
  everyone({ t: 'beds', n, of: all.length, go });
}
function electHost() {
  const ids = [...players].filter(([, p]) => p.hello).map(([id]) => id).sort((a, b) => a - b);
  const next = ids[0] ?? 0;
  if (next === hostId) return;
  hostId = next;
  if (!admin.ops.length) roles();
  if (hostId) { everyone({ t: 'host', id: hostId }); console.log(`${players.get(hostId).name} is now the host`); }
}


// ---------- admin (E1) ----------
// Kept in a file of its own beside the world (server/world.admin.json, or the file named by ADMIN), and never
// served to players: the password, the operators, the whitelist, bans, mutes, protected areas, the welcome
// message, and which player key each name belongs to (only a hash of it). What admins do is written to
// world.admin.log. Operators are named by OPS (comma-separated) the first time, or with "op <name>" typed into
// the server window; the password can start out as PASSWORD.
const BASE = DATA.replace(/\.json$/i, '');
const ADMIN_FILE = path.resolve(process.env.ADMIN || `${BASE}.admin.json`);
const LOG_FILE = `${BASE}.admin.log`;
let rules = null; // (js/admin.js and the block list, loaded before the server starts)
const lower = (s) => String(s ?? '').toLowerCase();
let admin = { password: '', whitelist: false, allowed: [], ops: [], bans: [], mutes: {}, keys: {}, motd: '', areas: [] };
try {
  const a = JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf8'));
  admin = { ...admin, ...a };
  for (const k of ['allowed', 'ops', 'bans', 'areas']) if (!Array.isArray(admin[k])) admin[k] = [];
  for (const k of ['mutes', 'keys']) if (!admin[k] || typeof admin[k] !== 'object') admin[k] = {};
} catch { /* none yet */ }
if (process.env.PASSWORD && !admin.password) admin.password = String(process.env.PASSWORD);
for (const n of String(process.env.OPS ?? '').split(',').map((s) => s.trim()).filter(Boolean)) if (!admin.ops.some((o) => lower(o) === lower(n))) admin.ops.push(n.slice(0, 20));
if (process.env.MOTD && !admin.motd) admin.motd = clean(process.env.MOTD, 200);
function saveAdmin() {
  const tmp = ADMIN_FILE + '.tmp';
  try { fs.writeFileSync(tmp, JSON.stringify(admin, null, 1)); fs.renameSync(tmp, ADMIN_FILE); } catch (err) { console.error('Could not save the admin settings:', err.message); }
}
saveAdmin();
function adminLog(by, text) {
  const line = `${new Date().toISOString()} ${by}: ${text}`;
  console.log(`[admin] ${by}: ${text}`);
  try { fs.appendFileSync(LOG_FILE, line + '\n'); } catch { /* not writable */ }
}
const hashKey = (k) => (k ? crypto.createHash('sha256').update(String(k)).digest('hex').slice(0, 32) : '');
const isOp = (p) => !!p && (p.console || admin.ops.some((o) => lower(o) === lower(p.name)));
// who may switch PvP: operators, or, on a server without any, the host (as before E1)
const mayPvp = (id, p) => isOp(p) || (!admin.ops.length && id === hostId);
const banOf = (name, keyHash, ip) => {
  const now = Date.now();
  admin.bans = admin.bans.filter((b) => !b.until || b.until > now);
  return admin.bans.find((b) => lower(b.name) === lower(name) || (keyHash && b.key === keyHash) || (ip && b.ip === ip)) ?? null;
};
const muteOf = (name) => { const u = admin.mutes[lower(name)]; if (u && u !== -1 && u < Date.now()) { delete admin.mutes[lower(name)]; return 0; } return u || 0; };
// (wrong passwords: five in ten minutes from one address and it has to wait)
const tries = new Map();
function role(id, p) { if (p.hello) p.ws.send({ t: 'role', op: isOp(p), pvp: mayPvp(id, p), opsSet: admin.ops.length > 0 }); }
function roles() { for (const [id, p] of players) role(id, p); }
function sendAreas(to) { const msg = { t: 'areas', l: admin.areas }; if (to) to.ws.send(msg); else everyone(msg); }
function deny(me, why, text) { me.ws.send({ t: 'denied', why, text }); setTimeout(() => me.ws.close(1008), 50); }
function find(name) {
  const n = lower(name);
  const all = [...players].filter(([, p]) => p.hello);
  const exact = all.find(([, p]) => lower(p.name) === n);
  if (exact) return exact;
  const some = all.filter(([, p]) => lower(p.name).startsWith(n));
  return some.length === 1 ? some[0] : null;
}
function kick(id, p, text, ban = false) {
  p.ws.send({ t: 'kicked', ban, text });
  setTimeout(() => p.ws.close(1008), 50);
}

const CONSOLE = { name: 'Server', console: true, state: null, ws: { send: (m) => { if (m.text) console.log(String(m.text)); } } };
const say = (to, text) => to.ws.send({ t: 'note', text, sys: true });
const COMMANDS = {
  help: { help: tn`/help: what you can do`, run: (me) => { for (const c of Object.values(COMMANDS)) if ((!c.op || isOp(me)) && !c.hidden) say(me, c.help); } },
  who: { help: tn`/who: who is playing`, run: (me) => { const l = [...players].filter(([, p]) => p.hello).map(([id, p]) => `${p.name}${isOp(p) ? ' (op)' : ''}${id === hostId ? ' (host)' : ''}`); say(me, tn`${l.length} playing: ${l.join(', ') || 'nobody'}`); } },
  msg: { help: tn`/msg <name> <words>: say something to one player`, run: (me, [who, ...rest]) => {
    const f = find(who ?? ''), text = clean(rest.join(' '), 200);
    if (!f || !text) return say(me, tn`Who to? /msg <name> <words>`);
    if (!me.console && muteOf(me.name)) return say(me, tn`You are muted`);
    f[1].ws.send({ t: 'chat', id: 0, name: `${me.name} (to you)`, text }); say(me, tn`(to ${f[1].name}) ${text}`);
  } },
  me: { help: tn`/me <action>: "* Alex waves"`, run: (me, args) => { const t = clean(args.join(' '), 200); if (t && !muteOf(me.name)) everyone({ t: 'note', text: `* ${me.name} ${t}` }); } },
  kick: { op: true, help: tn`/kick <name> [reason]: send a player off`, run: (me, [who, ...why]) => {
    const f = find(who ?? ''); if (!f) return say(me, tn`Nobody called ${who ?? '?'} is here`);
    const reason = clean(why.join(' '), 120);
    kick(f[0], f[1], tn`You were sent off by ${me.name}${reason ? `: ${reason}` : ''}`);
    everyone({ t: 'note', text: tn`${f[1].name} was sent off${reason ? `: ${reason}` : ''}` }); adminLog(me.name, `kicked ${f[1].name}${reason ? ` (${reason})` : ''}`);
  } },
  ban: { op: true, help: tn`/ban <name> [30m|2h|3d] [reason]: keep a player out (for good, or for a while)`, run: (me, [who, ...rest]) => {
    if (!who) return say(me, tn`/ban <name> [time] [reason]`);
    const f = find(who), span = rules.parseSpan(rest[0]);
    if (span) rest.shift();
    const reason = clean(rest.join(' '), 120), name = f ? f[1].name : clean(who, 20);
    if (isOp({ name }) && !me.console) return say(me, tn`Operators can't be banned (deop them first)`);
    admin.bans = admin.bans.filter((b) => lower(b.name) !== lower(name));
    admin.bans.push({ name, key: f ? f[1].keyHash : admin.keys[lower(name)] ?? '', ip: f ? f[1].ip : '', why: reason, by: me.name, at: Date.now(), until: span ? Date.now() + span : 0 });
    saveAdmin();
    const time = span ? ` for ${rules.spanText(span)}` : '';
    if (f) kick(f[0], f[1], tn`You were banned${time} by ${me.name}${reason ? `: ${reason}` : ''}`, true);
    everyone({ t: 'note', text: tn`${name} was banned${time}${reason ? `: ${reason}` : ''}` }); if (me.console) say(me, tn`Banned ${name}${time}`);
    adminLog(me.name, `banned ${name}${time}${reason ? ` (${reason})` : ''}`);
  } },
  unban: { op: true, help: tn`/unban <name>`, run: (me, [who]) => {
    const n = admin.bans.length; admin.bans = admin.bans.filter((b) => lower(b.name) !== lower(who)); saveAdmin();
    say(me, n === admin.bans.length ? tn`${who ?? '?'} isn't banned` : tn`${who} can come back`); if (n !== admin.bans.length) adminLog(me.name, `unbanned ${who}`);
  } },
  bans: { op: true, help: tn`/bans: who is banned`, run: (me) => { banOf(''); say(me, admin.bans.length ? admin.bans.map((b) => `${b.name}${b.until ? ` (${rules.spanText(b.until - Date.now())} left)` : ''}${b.why ? `: ${b.why}` : ''}`).join('; ') : tn`Nobody is banned`); } },
  mute: { op: true, help: tn`/mute <name> [30m|2h|3d]: stop a player chatting`, run: (me, [who, t]) => {
    const f = find(who ?? ''), name = f ? f[1].name : clean(who, 20); if (!name) return say(me, tn`/mute <name> [time]`);
    const span = rules.parseSpan(t);
    admin.mutes[lower(name)] = span ? Date.now() + span : -1; saveAdmin();
    if (f) say(f[1], tn`You were muted${span ? tn` for ${rules.spanText(span)}` : ''}`);
    say(me, tn`${name} is muted${span ? tn` for ${rules.spanText(span)}` : ''}`); adminLog(me.name, `muted ${name}${span ? ` for ${rules.spanText(span)}` : ''}`);
  } },
  unmute: { op: true, help: tn`/unmute <name>`, run: (me, [who]) => { const f = find(who ?? ''), name = f ? f[1].name : who; delete admin.mutes[lower(name)]; saveAdmin(); if (f) say(f[1], tn`You can chat again`); say(me, tn`${name} can chat again`); adminLog(me.name, `unmuted ${name}`); } },
  op: { op: true, help: tn`/op <name>: make a player an operator`, run: (me, [who]) => {
    const f = find(who ?? ''), name = f ? f[1].name : clean(who, 20); if (!name) return say(me, tn`/op <name>`);
    if (!admin.ops.some((o) => lower(o) === lower(name))) admin.ops.push(name);
    saveAdmin(); roles(); say(me, tn`${name} is an operator`); if (f && f[1] !== me) say(f[1], tn`${me.name} made you an operator: type /help to see what you can do`); adminLog(me.name, `opped ${name}`);
  } },
  deop: { op: true, help: tn`/deop <name>`, run: (me, [who]) => { admin.ops = admin.ops.filter((o) => lower(o) !== lower(who)); saveAdmin(); roles(); say(me, tn`${who} is no longer an operator`); adminLog(me.name, `deopped ${who}`); } },
  ops: { op: true, help: tn`/ops: the operators`, run: (me) => say(me, admin.ops.length ? tn`Operators: ${admin.ops.join(', ')}` : tn`No operators yet`) },
  whitelist: { op: true, help: tn`/whitelist on|off|add <name>|remove <name>|list: only let in the players on a list`, run: (me, [what, who]) => {
    const w = lower(what);
    if (w === 'on' || w === 'off') { admin.whitelist = w === 'on'; if (admin.whitelist) for (const p of players.values()) if (p.hello && !admin.allowed.some((n) => lower(n) === lower(p.name))) admin.allowed.push(p.name); }
    else if (w === 'add' && who) { if (!admin.allowed.some((n) => lower(n) === lower(who))) admin.allowed.push(clean(who, 20)); }
    else if (w === 'remove' && who) admin.allowed = admin.allowed.filter((n) => lower(n) !== lower(who));
    else if (w !== 'list') return say(me, COMMANDS.whitelist.help);
    saveAdmin();
    say(me, tn`Whitelist ${admin.whitelist ? tn`on` : tn`off`}: ${admin.allowed.join(', ') || tn`nobody on it`}`);
    if (w !== 'list') adminLog(me.name, `whitelist ${w}${who ? ` ${who}` : ''}`);
  } },
  tp: { op: true, help: tn`/tp <name> [to name] or /tp [name] <x> <y> <z>: move a player (you, if no name)`, run: (me, args) => {
    let who = me, to = null;
    const nums = args.filter((a) => /^-?\d+(\.\d+)?$/.test(a)).map(Number), names = args.filter((a) => !/^-?\d+(\.\d+)?$/.test(a));
    if (nums.length === 3) { if (names[0]) { const f = find(names[0]); if (!f) return say(me, tn`Nobody called ${names[0]} is here`); who = f[1]; } to = nums; }
    else if (names.length === 2) { const a = find(names[0]), b = find(names[1]); if (!a || !b) return say(me, tn`Who? /tp <name> <to name>`); who = a[1]; to = b[1].state?.p; }
    else if (names.length === 1) { const b = find(names[0]); if (!b) return say(me, tn`Nobody called ${names[0]} is here`); to = b[1].state?.p; }
    else return say(me, COMMANDS.tp.help);
    if (who.console) return say(me, tn`The server has no body to move: name a player`);
    if (!to) return say(me, tn`They haven't moved yet: try again in a moment`);
    const p = [num(to[0], -1e6, 1e6), num(to[1], -128, 400), num(to[2], -1e6, 1e6)];
    who.ws.send({ t: 'tp', p, by: me.name });
    adminLog(me.name, `moved ${who.name} to ${p.map(Math.round).join(' ')}`);
  } },
  time: { op: true, help: tn`/time day|noon|dusk|night|midnight|dawn`, run: (me, [t]) => {
    const v = { dawn: 0, day: 0.05, morning: 0.1, noon: 0.25, dusk: 0.48, evening: 0.48, night: 0.58, midnight: 0.75 }[lower(t)];
    if (v === undefined) return say(me, COMMANDS.time.help);
    toHost(me, { what: 'time', v }, `set the time to ${lower(t)}`);
  } },
  weather: { op: true, help: tn`/weather clear|rain|storm`, run: (me, [w]) => {
    if (!['clear', 'rain', 'storm'].includes(lower(w))) return say(me, COMMANDS.weather.help);
    toHost(me, { what: 'weather', v: lower(w) }, `set the weather to ${lower(w)}`);
  } },
  pvp: { op: true, help: tn`/pvp on|off: let players hurt each other`, run: (me, [w]) => {
    if (!['on', 'off'].includes(lower(w))) return say(me, COMMANDS.pvp.help);
    setPvp(lower(w) === 'on', me.name);
  } },
  say: { op: true, help: tn`/say <words>: speak as the server`, run: (me, args) => { const text = clean(args.join(' '), 200); if (text) { everyone({ t: 'chat', id: 0, name: '[Server]', text }); adminLog(me.name, `said: ${text}`); } } },
  motd: { op: true, help: tn`/motd <words> (or /motd off): the welcome message`, run: (me, args) => {
    admin.motd = lower(args[0]) === 'off' ? '' : clean(args.join(' '), 200); saveAdmin();
    say(me, admin.motd ? tn`Welcome message: ${admin.motd}` : (args.length ? tn`No welcome message now` : tn`There's no welcome message: /motd <words>`));
    if (args.length) adminLog(me.name, `set the welcome message: ${admin.motd || 'off'}`);
  } },
  password: { op: true, help: tn`/password <new> (or /password off): the password to join`, run: (me, [pw]) => {
    if (!pw) return say(me, admin.password ? tn`This server has a password (/password off to drop it)` : tn`Anyone can join: /password <new> to set one`);
    admin.password = lower(pw) === 'off' ? '' : String(pw).slice(0, 64); saveAdmin();
    say(me, admin.password ? tn`The password is set: everyone joining from now on needs it` : tn`Anyone can join now`); adminLog(me.name, admin.password ? 'set the password' : 'removed the password');
  } },
  protect: { op: true, help: tn`/protect add <name> <radius> [x z] | remove <name> | allow <name> <player> | disallow <name> <player> | list`, run: (me, [what, name, ...rest]) => {
    const w = lower(what), a = admin.areas.find((o) => lower(o.name) === lower(name));
    if (w === 'add') {
      const r = Math.round(+rest[0]), here = rest.length >= 3 ? [+rest[1], 0, +rest[2]] : me.state?.p;
      if (!name || !(r >= 1 && r <= rules.MAX_RADIUS) || !here || !here.every(Number.isFinite)) return say(me, tn`/protect add <name> <radius 1-${rules.MAX_RADIUS}>${me.console ? ' <x> <z>' : tn` (centred where you stand, or give x z)`}`);
      if (a) return say(me, tn`There's already an area called ${a.name}`);
      if (admin.areas.length >= rules.MAX_AREAS) return say(me, tn`That's as many areas as there can be`);
      admin.areas.push({ name: clean(name, 24), x: Math.round(here[0]), z: Math.round(here[2]), r, allow: [] });
      say(me, tn`${name}: protected for ${r} blocks round ${Math.round(here[0])}, ${Math.round(here[2])}`);
    } else if (w === 'remove') { if (!a) return say(me, tn`No area called ${name ?? '?'}`); admin.areas = admin.areas.filter((o) => o !== a); say(me, tn`${a.name} isn't protected now`); }
    else if (w === 'allow' || w === 'disallow') {
      if (!a || !rest[0]) return say(me, tn`/protect ${w} <area> <player>`);
      a.allow = (a.allow ?? []).filter((n) => lower(n) !== lower(rest[0]));
      if (w === 'allow') a.allow.push(clean(rest[0], 20));
      say(me, `${a.name}: ${a.allow.length ? tn`${a.allow.join(', ')} may build there` : tn`only operators may build there`}`);
    } else if (w === 'list' || !w) { return say(me, admin.areas.length ? admin.areas.map((o) => `${o.name} (${o.r} round ${o.x}, ${o.z}${o.allow?.length ? `; ${o.allow.join(', ')}` : ''})`).join('; ') : tn`No protected areas`); }
    else return say(me, COMMANDS.protect.help);
    saveAdmin(); sendAreas(); adminLog(me.name, `protect ${[what, name, ...rest].join(' ')}`);
  } },
  forget: { op: true, help: tn`/forget <name>: free up a name for someone playing from a new device`, run: (me, [who]) => { delete admin.keys[lower(who)]; saveAdmin(); say(me, tn`Anyone can now join as ${who ?? '?'} (and keep the name)`); adminLog(me.name, `released the name ${who}`); } },
  save: { op: true, help: tn`/save: save the world now`, run: (me) => { dirty = true; saveWorld(); saveAdmin(); say(me, tn`Saved`); } },
};
COMMANDS.w = { ...COMMANDS.msg, hidden: true };
// (F9) typed into the server's own window only (the desktop app sends it when you stop hosting): save and stop
COMMANDS.stop = { hidden: true, console: true, help: tn`stop: save the world and stop the server`, run: () => { stopServer(); } };
function toHost(me, m, text) {
  const h = players.get(hostId);
  if (!h?.hello) return say(me, tn`Nobody is playing to change it for`);
  h.ws.send({ t: 'admin', ...m, by: me.name });
  everyone({ t: 'note', text: `${me.name} ${text}` }); adminLog(me.name, text);
}
function setPvp(on, by) {
  world.pvp = !!on; dirty = true;
  everyone({ t: 'pvp', on: world.pvp, by });
  console.log(`${by} turned PvP ${world.pvp ? 'on' : 'off'}`);
}
function command(me, line) {
  const [word, ...args] = line.replace(/^\//, '').trim().split(/\s+/);
  const c = COMMANDS[lower(word)];
  if (!c || (c.op && !isOp(me)) || (c.console && !me.console)) { say(me, c ? tn`Only operators can do that` : tn`There's no /${word}: try /help`); return; }
  try { c.run(me, args); } catch (err) { say(me, tn`That didn't work (${err.message})`); }
}
// commands typed into the server's own window, as the server (with or without the /)
if (process.stdin && !process.env.NO_CONSOLE) {
  process.stdin.setEncoding('utf8');
  let pend = '';
  process.stdin.on('data', (d) => { pend += d; let i; while ((i = pend.indexOf('\n')) >= 0) { const l = pend.slice(0, i).trim(); pend = pend.slice(i + 1); if (l) command(CONSOLE, l); } });
  process.stdin.on('error', () => {});
}
function join(ws) {
  if (players.size >= MAX_PLAYERS) { ws.send({ t: 'full' }); ws.close(1013); return; }
  const id = nextId++, me = { ws, name: `Player ${id}`, look: cleanLook({}), state: null, hello: false, budget: 1500, last: Date.now() };
  players.set(id, me);
  ws.onmessage = (raw) => {
    // a simple flood limit: about 300 messages a second on average, in bursts of up to 1500 (a busy farm
    // or quarry sends a lot of block changes)
    const now = Date.now();
    me.budget = Math.min(1500, me.budget + (now - me.last) * 0.3); me.last = now;
    if ((me.budget -= 1) < 0) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    handle(id, me, m);
  };
  ws.onclose = () => {
    players.delete(id);
    if (me.hello) { others(id, { t: 'leave', id }); console.log(`${me.name} left (${players.size} playing)`); }
    if (id === hostId) { hostId = 0; electHost(); }
    if (me.hello && [...players.values()].some((p) => p.bed)) beds(); // (the one still up may have left)
  };
}

function handle(id, me, m) {
  switch (m.t) {
    case 'hello': {
      if (me.hello || me.checked) return;
      me.checked = true;
      me.name = clean(m.name, 20) || me.name;
      me.look = cleanLook(m.look);
      // (E1) who may come in: not anyone banned, only with the password if there is one, only on the whitelist
      // if it's on, and only under a name that is theirs (each game has a key of its own, and the first to use a
      // name keeps it)
      me.ip = me.ws.sock?.remoteAddress ?? '';
      me.keyHash = typeof m.key === 'string' && /^[0-9a-f]{16,64}$/i.test(m.key) ? hashKey(m.key) : '';
      const ban = banOf(me.name, me.keyHash, me.ip);
      if (ban) return deny(me, 'banned', tn`You are banned from this server${ban.until ? tn` for ${rules.spanText(ban.until - Date.now())} more` : ''}${ban.why ? `: ${ban.why}` : ''}`);
      const t = tries.get(me.ip);
      if (t && t.n >= 5 && Date.now() - t.at < 600e3) return deny(me, 'password', tn`Too many wrong passwords: wait ten minutes`);
      if (admin.password && String(m.pass ?? '') !== admin.password) {
        tries.set(me.ip, { n: (t && Date.now() - t.at < 600e3 ? t.n : 0) + 1, at: Date.now() });
        return deny(me, 'password', m.pass ? tn`That isn't the password` : tn`This server needs a password`);
      }
      tries.delete(me.ip);
      const owner = admin.keys[lower(me.name)];
      if (owner && owner !== me.keyHash) return deny(me, 'name', tn`Someone else plays here as ${me.name}: choose another name (or ask an operator to /forget it)`);
      if (admin.whitelist && !isOp(me) && !admin.allowed.some((n) => lower(n) === lower(me.name))) return deny(me, 'whitelist', tn`You aren't on this server's whitelist`);
      if ([...players.values()].some((p) => p !== me && p.hello && lower(p.name) === lower(me.name))) return deny(me, 'name', tn`Someone called ${me.name} is already playing`);
      if (!owner && me.keyHash) { admin.keys[lower(me.name)] = me.keyHash; saveAdmin(); }
      me.hello = true;
      const edits = Object.entries(world.edits).map(([k, v]) => { const [x, y, z] = k.split(',').map(Number); return [x, y, z, v]; });
      if (!hostId) hostId = id;
      me.ws.send({ t: 'welcome', id, host: hostId, pvp: !!world.pvp, clock: world.clock ?? null, kv: world.kv, seed: world.seed, tall: !!world.tall, villages: world.villages === 2 ? 2 : 1, biomes: world.biomes === 2 ? 2 : 0, isles: world.isles === 1 ? 1 : 0, sea: world.sea === 1 ? 1 : 0, deep: world.deep === 1 ? 1 : 0, world: world.id, edits, drops: (cleanDrops(), [...drops.values()]), players: [...players].filter(([pid, p]) => pid !== id && p.hello).map(([pid, p]) => ({ id: pid, name: p.name, look: p.look, state: p.state })) });
      others(id, { t: 'join', id, name: me.name, look: me.look });
      role(id, me); sendAreas(me);
      if (muteOf(me.name)) say(me, tn`You are muted here`);
      if (admin.motd) say(me, admin.motd);
      console.log(`${me.name} joined (${players.size} playing)`);
      break;
    }
    case 'move': {
      if (!me.hello || !Array.isArray(m.p)) return;
      const x = num(m.p[0], -1e6, 1e6), y = num(m.p[1], -200, 512), z = num(m.p[2], -1e6, 1e6);
      if (x === null || y === null || z === null) return;
      me.state = { p: [x, y, z], yaw: num(m.yaw, -1e4, 1e4) ?? 0, pitch: num(m.pitch, -2, 2) ?? 0, held: m.held | 0, sw: !!m.sw, sp: num(m.sp, 0, 50) ?? 0, g: !!m.g, ...(m.gl ? { gl: true } : {}) };
      others(id, { t: 'move', id, ...me.state });
      break;
    }
    case 'block': {
      if (!me.hello) return;
      const x = m.x | 0, y = m.y | 0, z = m.z | 0, b = m.id | 0;
      if (y < (world.deep === 1 ? -128 : 0) || y >= WORLD_H || Math.abs(x) > 1e6 || Math.abs(z) > 1e6 || b < 0 || b > 65535 || isTide(b)) return;
      const k = `${x},${y},${z}`;
      // (E1) in a protected area, what a player does themselves (rather than what their game does: crops,
      // leaves, machines) is only building or digging if they may, though anyone can use a door or a lever
      if (m.me && admin.areas.length && rules.blockedBy(admin.areas, x, z, me.name, isOp(me)) && !rules.isUse(rules.BLOCKS, world.edits[k], b)) {
        if (k in world.edits) me.ws.send({ t: 'block', x, y, z, id: world.edits[k] });
        return;
      }
      if (!(k in world.edits)) { if (editCount >= MAX_EDITS) return; editCount++; }
      world.edits[k] = b; dirty = true;
      others(id, { t: 'block', x, y, z, id: b });
      break;
    }
    case 'chat': {
      if (!me.hello) return;
      const text = clean(m.text, 200);
      if (!text) return;
      if (text.startsWith('/')) { command(me, text); return; }
      if (muteOf(me.name)) { say(me, tn`You are muted`); return; }
      console.log(`<${me.name}> ${text}`);
      for (const p of players.values()) if (p.hello) p.ws.send({ t: 'chat', id, name: me.name, text });
      break;
    }
    case 'clock': { // (from the host only) the time of day, the day, the weather
      if (id !== hostId) return;
      const c = { time: num(m.time, 0, 1) ?? 0, day: Math.max(1, m.day | 0), raining: !!m.raining, storm: !!m.storm, timer: num(m.timer, 0, 1e5) ?? 60, at: Date.now(),
        plan: Array.isArray(m.plan) ? m.plan.slice(0, 6).map((e) => (Array.isArray(e) ? [!!e[0], num(e[1], 0, 3600) ?? 60, !!e[2]] : [false, 60, false])) : [] }; // (F5: the weather to come)
      world.clock = c; dirty = true;
      others(id, { t: 'clock', ...c, why: clean(m.why, 12) });
      break;
    }
    case 'kv': {
      if (!me.hello || !KV_CHANNELS.includes(m.ch) || typeof m.k !== 'string' || !/^-?\d{1,7},-?\d{1,3},-?\d{1,7}$/.test(m.k)) return;
      const box = world.kv[m.ch];
      if (m.v === null || m.v === undefined) { if (m.k in box) { delete box[m.k]; kvCount--; } }
      else {
        if (JSON.stringify(m.v).length > (m.ch === 'ghost' ? MAX_GHOST : MAX_VALUE)) return;
        if (!(m.k in box)) { if (kvCount >= MAX_KV) return; kvCount++; }
        box[m.k] = m.v;
      }
      dirty = true;
      others(id, { t: 'kv', ch: m.ch, k: m.k, v: m.v ?? null });
      break;
    }
    case 'drop': { // something put on the ground: { u, s: { id, count, ... }, p: [x, y, z], v: [vx, vy, vz] }
      if (!me.hello || typeof m.u !== 'string' || m.u.length > 24 || drops.has(m.u) || !m.s || !(m.s.id > 0) || !(m.s.count > 0) || m.s.count > 9999) return;
      if (!Array.isArray(m.p) || m.p.length !== 3 || !m.p.every(Number.isFinite) || JSON.stringify(m.s).length > 4000) return;
      const v = Array.isArray(m.v) && m.v.length === 3 && m.v.every(Number.isFinite) ? m.v : [0, 0, 0];
      cleanDrops();
      drops.set(m.u, { u: m.u, s: m.s, p: m.p, at: Date.now() });
      others(id, { t: 'drop', u: m.u, s: m.s, p: m.p, v, d: num(m.d, 0, 5) ?? 0 });
      break;
    }
    case 'take': { // a player (or a machine in their part of the world) picks something up: the first to ask gets it
      if (!me.hello || typeof m.u !== 'string') return;
      if (drops.delete(m.u)) { me.ws.send({ t: 'got', u: m.u }); others(id, { t: 'gone', u: m.u }); }
      else me.ws.send({ t: 'gone', u: m.u });
      break;
    }
    case 'bed': if (me.hello) { me.bed = !!m.on; beds(); } break;
    case 'mobs': { // (the creatures a player's game runs, for the others to draw: passed on, not kept)
      if (!me.hello || !Array.isArray(m.l) || m.l.length > 400 || (m.g != null && (!Array.isArray(m.g) || m.g.length > 400))) return;
      others(id, { t: 'mobs', id, l: m.l, g: m.g ?? [] });
      break;
    }
    case 'swing': if (me.hello) others(id, { t: 'swing', id }); break;
    // (E2) books and music rolls: each is known by a hash of what's in it, which the server checks, and kept
    // with the world; a game asks for one it hasn't got. Notes played are passed on to the others.
    case 'doc': {
      if (!me.hello || !rules?.cleanDoc || typeof m.h !== 'string' || JSON.stringify(m.v ?? null).length > (m.v?.k === 'p' || m.v?.k === 'm' ? MAX_GHOST : MAX_VALUE * 2)) return;
      const d = rules.cleanDoc(m.v);
      if (!d || rules.hashDoc(d) !== m.h || m.h in world.docs) return;
      if (Object.keys(world.docs).length >= MAX_DOCS) return;
      world.docs[m.h] = d; dirty = true;
      break;
    }
    case 'doc?': {
      if (!me.hello || typeof m.h !== 'string') return;
      const d = Object.hasOwn(world.docs, m.h) ? world.docs[m.h] : null;
      if (d) me.ws.send({ t: 'doc', h: m.h, v: d });
      break;
    }
    case 'tune': {
      if (!me.hello || typeof m.i !== 'string' || m.i.length > 12 || !Array.isArray(m.p) || m.p.length !== 3 || !m.p.every(Number.isFinite)) return;
      const now = Date.now();
      me.tunes = Math.min(40, (me.tunes ?? 40) + ((now - (me.tuneAt ?? now)) / 1000) * 20); me.tuneAt = now;
      if (me.tunes < 1) return;
      me.tunes--;
      others(id, { t: 'tune', id, p: m.p.map((v) => Math.round(v * 10) / 10), i: m.i, n: Math.max(0, Math.min(36, m.n | 0)) });
      break;
    }
    case 'hazard': { // (E7) an earthquake (or a fire, a flood) where a player is: those near feel it too
      if (!me.hello || ![m.x, m.z].every(Number.isFinite) || !['quake', 'fire', 'flood'].includes(m.k)) return;
      others(id, { t: 'hazard', id, k: m.k, x: Math.round(m.x), z: Math.round(m.z) });
      break;
    }
    case 'finale': { // (the Gloam is beaten at the altar at x, y, z: everyone near it shares the win)
      if (!me.hello || ![m.x, m.y, m.z].every(Number.isFinite)) return;
      others(id, { t: 'finale', id, name: me.name, x: Math.round(m.x), y: Math.round(m.y), z: Math.round(m.z), lv: Math.min(8, Math.max(0, m.lv | 0)) });
      break;
    }
    case 'warden': { // (F6) the Bellwarden or the Squall is beaten: everyone near shares the win
      if (!me.hello || !['bellwarden', 'squall'].includes(m.kind) || !Number.isFinite(m.x) || !Number.isFinite(m.z)) return;
      others(id, { t: 'warden', id, name: me.name, kind: m.kind, x: Math.round(m.x), z: Math.round(m.z), lv: Math.min(8, Math.max(0, m.lv | 0)) });
      break;
    }
    case 'bell': { // (F6) a bronze bell rung: everyone hears it (one a second from each player at most)
      if (!me.hello || ![m.x, m.y, m.z].every(Number.isFinite)) return;
      const now = Date.now();
      if (now - (me.bellAt ?? 0) < 1000) return;
      me.bellAt = now;
      others(id, { t: 'bell', id, name: me.name, x: Math.round(m.x), y: Math.round(m.y), z: Math.round(m.z) });
      break;
    }
    case 'charm': { // (F6) a weather charm used: the host's game keeps the weather
      if (!me.hello || id === hostId || !['rain', 'clear'].includes(m.v)) return;
      const h = players.get(hostId);
      if (!h?.hello) return;
      h.ws.send({ t: 'admin', what: 'weather', v: m.v, by: me.name });
      everyone({ t: 'note', text: tn`${me.name} turns a weather charm` });
      break;
    }
    case 'vigil': { // (R5) the Unlit is beaten at the Landing: everyone there shares the win
      if (!me.hello) return;
      others(id, { t: 'vigil', id, name: me.name, lv: Math.min(8, Math.max(0, m.lv | 0)) });
      break;
    }
    // v41: players fighting each other, only while the host has PvP on. A hit goes to the one struck, from
    // someone close enough to have reached them; they take it, and say so if it beat them.
    case 'pvp': {
      if (!me.hello || !mayPvp(id, me)) return;
      setPvp(m.on, me.name);
      if (isOp(me)) adminLog(me.name, `turned PvP ${world.pvp ? 'on' : 'off'}`);
      break;
    }
    case 'hit': {
      const to = players.get(m.to | 0);
      if (!me.hello || !world.pvp || !to?.hello || to === me) return;
      const a = me.state?.p, b = to.state?.p;
      if (a && b && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 7) return; // (out of reach)
      to.ws.send({ t: 'hit', id, name: me.name, dmg: num(m.dmg, 0, 20) ?? 0, k: [num(m.k?.[0], -12, 12) ?? 0, num(m.k?.[1], -12, 12) ?? 0] });
      break;
    }
    case 'slain': {
      const by = players.get(m.by | 0);
      if (!me.hello || !world.pvp || !by?.hello) return;
      everyone({ t: 'note', text: tn`${me.name} was beaten by ${by.name}` });
      break;
    }
    case 'look': if (me.hello) { me.look = cleanLook(m.look); others(id, { t: 'look', id, look: me.look }); } break;
    default: break;
  }
}

// (the admin rules, the block list and the book checks come from the game's own files, so both sides agree)
(async () => {
  const { pathToFileURL } = require('url');
  const [A, B, W] = await Promise.all(['admin', 'blocks', 'writing'].map((f) => import(pathToFileURL(path.join(ROOT, `js/${f}.js`)).href)));
  rules = { ...A, BLOCKS: B.BLOCKS, cleanDoc: W.cleanDoc, hashDoc: W.hashDoc };
  server.listen(PORT, listening);
})();
function listening() {
  const nets = Object.values(require('os').networkInterfaces()).flat().filter((n) => n && n.family === 'IPv4' && !n.internal).map((n) => n.address);
  console.log(`Minicraft server running. Open http://localhost:${PORT}${nets.length ? ` (or, on your network, ${nets.map((a) => `http://${a}:${PORT}`).join(', ')})` : ''}`);
  console.log('In the game: Menu → Multiplayer → Join. Type help here for the admin commands (op <name> makes someone an operator).');
  if (admin.password) console.log('Players need the password to join.');
}
